/**
 * Comandos extra de grupo: notas, reglas, votos, bio, nombre, enlaces,
 * simulación de bienvenida y expulsión masiva.
 */
import config from '../config.js'
import db from './database.js'
import {
  bareJid,
  digitsOf,
  displayName,
  isOwner,
  phoneFromJid,
  resolveTargetJid,
  mentionToken
} from './functions.js'

const notesOf = (chat) => {
  if (!chat) return null
  if (!chat.notes || typeof chat.notes !== 'object') chat.notes = {}
  return chat.notes
}

const votesOf = (chat) => {
  if (!chat) return null
  if (!chat.votes || typeof chat.votes !== 'object') chat.votes = {}
  return chat.votes
}

const nameOf = (jid) => String(jid || '').split('@')[0]

export const extraGroup = async (command, m, ctx = {}) => {
  const { text = '', args = [], chat, conn, metadata, prefix = '.', isAdmin, isBotAdmin } = ctx

  if (['nota', 'vernotas', 'delnota', 'reglas', 'menubienvenidas'].includes(command)) {
    if (!chat) return m.reply('⚠️ Este comando solo funciona en grupos.')
    const notes = notesOf(chat)

    if (command === 'nota') {
      const raw = String(text || '').trim()
      const match = raw.match(/^(\S+)\s+([\s\S]+)$/)
      const quotedText = m.quoted?.body ? String(m.quoted.body).trim() : ''
      const name = quotedText && raw && !match ? raw.toLowerCase() : (match?.[1] || 'nota').toLowerCase()
      const content = match?.[2]?.trim() || quotedText
      if (!content) {
        return m.reply(`📝 Uso: *${prefix}nota <nombre> <texto>* o responde a un mensaje con *${prefix}nota <nombre>*`)
      }
      notes[name] = content.slice(0, 2000)
      db.scheduleSave(500)
      return m.reply(`📌 Nota *${name}* guardada.`)
    }

    if (command === 'vernotas') {
      const entries = Object.entries(notes)
      if (!entries.length) return m.reply('📭 No hay notas guardadas en este grupo.')
      return m.reply(
        [`📝 *NOTAS DEL GRUPO* — ${config.botName}`, '', ...entries.map(([name, content]) => `• *${name}*: ${content}`)].join('\n')
      )
    }

    if (command === 'delnota') {
      const name = String(text || '').trim().toLowerCase()
      if (!name) return m.reply(`⚙️ Uso: *${prefix}delnota <nombre>*`)
      if (!notes[name]) return m.reply(`⚠️ No existe la nota *${name}*.`)
      delete notes[name]
      db.scheduleSave(500)
      return m.reply(`🗑️ Nota *${name}* eliminada.`)
    }

    if (command === 'reglas') {
      const raw = String(text || '').trim()
      if (!raw) {
        return m.reply(
          chat.rules
            ? `📜 *REGLAS DEL GRUPO*\n\n${chat.rules}`
            : `📜 Este grupo no tiene reglas guardadas.\n\nUsa *${prefix}reglas <texto>* para agregarlas.`
        )
      }
      chat.rules = raw.slice(0, 2000)
      db.scheduleSave(500)
      return m.reply('✅ Reglas del grupo guardadas.')
    }

    // menubienvenidas
    return m.reply(
      [
        `👋 *BIENVENIDAS Y DESPEDIDAS* — ${config.botName}`,
        '',
        `Bienvenida: *${chat.welcome ? 'ACTIVADA' : 'DESACTIVADA'}*`,
        `Despedida : *${chat.goodbye ? 'ACTIVADA' : 'DESACTIVADA'}*`,
        '',
        `• ${prefix}welcome on|off`,
        `• ${prefix}goodbye on|off`,
        `• ${prefix}setwelcome <texto>`,
        `• ${prefix}setgoodbye <texto>`,
        `• ${prefix}testebienvenida`,
        `• ${prefix}testedespedida`
      ].join('\n')
    )
  }

  if (['upvote', 'devote', 'delvote', 'listvote'].includes(command)) {
    if (!chat) return m.reply('⚠️ Solo en grupos.')
    const votes = votesOf(chat)
    const target = resolveTargetJid(m, text)
    if (command === 'listvote') {
      const entries = Object.entries(votes)
        .map(([number, voters]) => [number, Array.isArray(voters) ? voters.length : 0])
        .filter(([, count]) => count > 0)
        .sort((a, b) => b[1] - a[1])
      if (!entries.length) return m.reply('🗳️ No hay votos registrados en este grupo.')
      return m.reply(
        [
          `🗳️ *VOTOS DEL GRUPO* — ${config.botName}`,
          '',
          ...entries.map(([number, count], index) => `${index + 1}. @${number} — *${count}* voto(s)`)
        ].join('\n'),
        { mentions: entries.map(([number]) => `${number}@s.whatsapp.net`) }
      )
    }
    if (!target) return m.reply(`⚙️ Uso: *${prefix}${command} @usuario*`)
    const number = digitsOf(bareJid(target))
    const voters = Array.isArray(votes[number]) ? votes[number] : []
    if (command === 'upvote') {
      const voter = digitsOf(bareJid(m.sender))
      if (voters.includes(voter)) return m.reply('⚠️ Ya votaste por esa persona.')
      voters.push(voter)
      votes[number] = voters
      db.scheduleSave(500)
      return m.reply(`✅ Votaste por ${mentionToken(target, metadata)}. Total: *${voters.length}* voto(s).`, {
        mentions: [target]
      })
    }
    if (command === 'devote') {
      const voter = digitsOf(bareJid(m.sender))
      votes[number] = voters.filter((item) => item !== voter)
      if (!votes[number].length) delete votes[number]
      db.scheduleSave(500)
      return m.reply(`✅ Quitaste tu voto de ${mentionToken(target, metadata)}.`, { mentions: [target] })
    }
    delete votes[number]
    db.scheduleSave(500)
    return m.reply(`🗑️ Votos de ${mentionToken(target, metadata)} eliminados.`, { mentions: [target] })
  }

  if (command === 'getbio') {
    const target = resolveTargetJid(m, text) || m.sender
    const phone = phoneFromJid(target, metadata) || bareJid(target)
    let status = ''
    try {
      if (typeof conn.fetchStatus === 'function') {
        const data = await conn.fetchStatus(`${phone}@s.whatsapp.net`)
        status = data?.status || ''
      }
    } catch {
      status = ''
    }
    if (!status) return m.reply('⚠️ No pude leer la bio de ese usuario.')
    return m.reply(`📖 *BIO DE ${displayName(target, metadata)}*\n\n${status}`)
  }

  if (command === 'getname') {
    const target = resolveTargetJid(m, text) || m.sender
    const participant = (metadata?.participants || []).find(
      (item) => bareJid(item.id) === bareJid(target) || bareJid(item.phoneNumber) === bareJid(target)
    )
    const name = displayName(target, metadata)
    return m.reply(
      [
        `👤 *NOMBRE*`,
        '',
        `Nombre: *${name}*`,
        `Usuario: *${participant?.notify || 'No disponible'}*`,
        `Número: *${phoneFromJid(target, metadata) || bareJid(target)}*`
      ].join('\n')
    )
  }

  if (command === 'linkslist') {
    const lines = [`🔗 *ENLACES* — ${config.botName}`, '']
    if (config.menu?.groupUrl) lines.push(`• Grupo: ${config.menu.groupUrl}`)
    if (config.menu?.channelUrl) lines.push(`• Canal: ${config.menu.channelUrl}`)
    if (m.isGroup) {
      try {
        const code = await conn.groupInviteCode(m.chat)
        lines.push(`• Este grupo: https://chat.whatsapp.com/${code}`)
      } catch {
        /* sin permiso de admin */
      }
    }
    lines.push('', `• Repo: https://github.com/jhondzn03-bit/botcraft-legacy`)
    return m.reply(lines.join('\n'))
  }

  if (command === 'simular') {
    if (!chat) return m.reply('⚠️ Solo en grupos.')
    const option = String(args[0] || '').toLowerCase()
    const bye = ['bye', 'salir', 'despedida', 'adios', 'adiós'].includes(option)
    if (!['hi', 'hola', 'welcome', 'bienvenida', 'bye', 'salir', 'despedida', 'adios', 'adiós'].includes(option)) {
      return m.reply(`🧪 Uso: *${prefix}simular bienvenida* o *${prefix}simular despedida*`)
    }
    const template = bye ? chat.goodbyeText : chat.welcomeText
    const user = mentionToken(resolveTargetJid(m, args.slice(1).join(' ')) || m.sender, metadata)
    const preview = typeof template === 'string' && template.trim()
      ? template
          .replace(/[@#]user/g, user)
          .replace(/[@#]group/g, metadata?.subject || 'este grupo')
          .replace(/[@#]count/g, String(metadata?.participants?.length || 1))
          .replace(/[@#]bot/g, config.botName)
      : bye
        ? `👋 ${user} ha salido del grupo.`
        : `👋 ¡Bienvenido/a ${user} a ${metadata?.subject || 'este grupo'}!`
    return m.reply(preview, { mentions: [m.sender] })
  }

  if (command === 'kicktodos') {
    if (!m.isGroup) return m.reply(config.messages.onlyGroup)
    if (!isAdmin && !isOwner(m.sender)) return m.reply(config.messages.onlyAdmin)
    if (!isBotAdmin) return m.reply(config.messages.botNotAdmin)
    const confirm = String(text || '').trim().toLowerCase()
    const participants = metadata?.participants || []
    const removable = participants.filter((p) => {
      if (p.admin === 'admin' || p.admin === 'superadmin') return false
      const number = digitsOf(bareJid(p.phoneNumber || p.id))
      if (!number) return false
      if (config.owners.some((owner) => digitsOf(owner.number) === number)) return false
      if (String(conn.user?.id || '').includes(number)) return false
      return true
    })
    if (!['si', 'sí', 'confirmar', 'confirmo', 'yes'].includes(confirm)) {
      return m.reply(
        `⚠️ *KICKTODOS*\n\nSe expulsará a *${removable.length}* miembro(s) que no son admin (se exceptúan owners y el bot).\n\nPara confirmar escribe: *${prefix}kicktodos si*`
      )
    }
    if (!removable.length) return m.reply('✅ No hay miembros que se puedan expulsar.')
    let removed = 0
    for (let i = 0; i < removable.length; i += 5) {
      const chunk = removable.slice(i, i + 5).map((p) => p.id)
      try {
        await conn.groupParticipantsUpdate(m.chat, chunk, 'remove')
        removed += chunk.length
      } catch {
        /* continúa con el siguiente grupo */
      }
    }
    return m.reply(`✅ Expulsados *${removed}* miembro(s) del grupo.`)
  }

  if (command === 'fijar') {
    if (!m.isGroup) return m.reply(config.messages.onlyGroup)
    if (!isAdmin && !isOwner(m.sender)) return m.reply(config.messages.onlyAdmin)
    const quoted = m.quoted
    if (!quoted?.id) return m.reply(`📌 Responde al mensaje que quieres fijar con *${prefix}fijar*.`)
    try {
      await conn.relayMessage(
        m.chat,
        {
          pinInChatMessage: {
            key: {
              remoteJid: m.chat,
              fromMe: Boolean(quoted.fromMe),
              id: quoted.id,
              participant: quoted.sender || undefined
            },
            type: 1,
            senderTimestampMs: Date.now()
          }
        },
        {}
      )
      return m.reply('📌 Mensaje fijado en el grupo.')
    } catch (error) {
      return m.reply(`⚠️ No pude fijar el mensaje: ${String(error.message || error).slice(0, 120)}`)
    }
  }

  if (command === 'leavegcall') {
    return m.reply('📞 No hay ninguna llamada grupal activa en este chat.')
  }

  return m.reply(`⚠️ Comando *${command}* no reconocido.`)
}
