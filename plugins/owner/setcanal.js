import db from '../../lib/database.js'
import { channelRules } from '../../lib/channel.js'

const LINK_RE = /whatsapp\.com\/channel\/([A-Za-z0-9_-]+)/i

const resolveChannel = async (conn, input) => {
  const value = String(input || '').trim()
  if (value.endsWith('@newsletter')) return { jid: value, name: 'Canal' }

  const match = value.match(LINK_RE)
  const code = match ? match[1] : value
  if (!code) return null
  if (typeof conn.newsletterMetadata !== 'function') {
    throw new Error('Tu conexión no permite leer canales. Pásame el JID del canal (termina en @newsletter).')
  }
  const meta = await conn.newsletterMetadata('invite', code)
  if (!meta?.id) throw new Error('No pude leer el canal. Revisa el enlace e intenta de nuevo.')
  return { jid: meta.id, name: meta.name || meta.thread_metadata?.name?.text || 'Canal' }
}

const HELP = (prefix) =>
  [
    '📡 *Reenvío desde canal*',
    '',
    'Reenvía aquí los mensajes nuevos de un canal de WhatsApp.',
    '',
    '*Comandos:*',
    `• ${prefix}setcanal <enlace del canal> — activar en este chat`,
    `• ${prefix}setcanal <jid @newsletter> — activar con el JID`,
    `• ${prefix}setcanal — ver los canales de este chat`,
    `• ${prefix}setcanal off — desactivar en este chat`,
    '',
    '*Ejemplo:*',
    `${prefix}setcanal https://whatsapp.com/channel/0029...`,
    '',
    '_Solo dueño o administradores del grupo._'
  ].join('\n')

export default {
  name: 'setcanal',
  alias: ['canal', 'delcanal'],
  category: 'owner',
  desc: 'Reenvía mensajes de un canal de WhatsApp a este chat',
  usage: 'setcanal <enlace|jid> | setcanal off',
  cooldown: 5,
  async run(m, { args, prefix, conn, isOwner, isAdmin }) {
    if (!isOwner && !(m.isGroup && isAdmin)) {
      return m.reply('🔐 Solo el dueño o los administradores del grupo pueden usar este comando.')
    }

    const option = String(args[0] || '').trim()
    const rules = channelRules()
    const mine = rules.filter((rule) => rule.target === m.chat)

    if (!option) {
      const list = mine.length
        ? mine
            .map(
              (rule, index) =>
                `┃ ${index + 1}. *${rule.name || 'Canal'}*\n┃    ${rule.channel}`
            )
            .join('\n')
        : '┃ _Sin canales configurados en este chat._'
      return m.reply(
        [
          '╭········「 📡 CANALES 」········',
          list,
          '╰········⬣',
          '',
          HELP(prefix)
        ].join('\n')
      )
    }

    if (['off', 'del', 'borrar', 'quitar', 'stop'].includes(option.toLowerCase())) {
      db.data.settings.channels = rules.filter((rule) => rule.target !== m.chat)
      db.scheduleSave()
      return m.reply('🔴 Reenvío desde canal desactivado en este chat.')
    }

    let resolved
    try {
      resolved = await resolveChannel(conn, option)
    } catch (error) {
      return m.reply(`❌ ${error.message}`)
    }
    if (!resolved?.jid) return m.reply(`❌ No entendí el canal: *${option}*\n\n${HELP(prefix)}`)

    const exists = mine.some((rule) => rule.channel === resolved.jid)
    if (exists) {
      return m.reply(`✅ Ese canal ya está activo en este chat: *${resolved.name}*`)
    }

    rules.push({
      channel: resolved.jid,
      target: m.chat,
      name: resolved.name,
      enabled: true,
      setBy: m.senderNumber || null,
      at: Date.now()
    })
    db.scheduleSave()

    return m.reply(
      [
        '🟢 *Canal activado en este chat.*',
        '',
        `📡 Canal: *${resolved.name}*`,
        'Los mensajes nuevos del canal se reenviarán aquí.',
        '',
        `▸ Apagar: *${prefix}setcanal off*`
      ].join('\n')
    )
  }
}
