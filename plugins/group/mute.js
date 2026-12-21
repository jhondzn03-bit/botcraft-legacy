import config from '../../config.js'
import { targetNumber, phoneFromJid, cleanPhoneNumber, bareJid, sameJid } from '../../lib/functions.js'

const resolveIdentifiers = (m, text, metadata) => {
  const ids = new Set()
  if (m?.mentionedJid?.length) {
    const jid = m.mentionedJid[0]
    ids.add(jid)
    ids.add(bareJid(jid))
    const phone = targetNumber(m, text, metadata)
    if (phone) ids.add(phone)
  }
  if (m?.quoted?.sender) {
    const jid = m.quoted.sender
    ids.add(jid)
    ids.add(bareJid(jid))
    const phone = phoneFromJid(jid, metadata)
    if (phone) ids.add(phone)
  }
  const typed = cleanPhoneNumber(text)
  if (typed) ids.add(typed)
  return [...ids].filter(Boolean)
}

export default {
  name: 'mute',
  alias: ['unmute'],
  category: 'group',
  desc: 'Silencia a un usuario: el bot borra sus mensajes hasta que se use .unmute',
  usage: 'mute @usuario | unmute @usuario',
  admin: true,
  botAdmin: true,
  group: true,
  cooldown: 3,
  async run(m, { command, text, chat, db, metadata }) {
    const ids = resolveIdentifiers(m, text, metadata)
    const number = ids.find((item) => /^\d{8,}$/.test(item)) || ids[0] || ''
    if (!number || number.length < 8) {
      return m.reply('✏️ Menciona a un usuario o responde a su mensaje.\\nEjemplo: *#mute @usuario*')
    }

    chat.mutedUsers = Array.isArray(chat.mutedUsers) ? chat.mutedUsers : []

    if (command === 'mute') {
      const already = ids.some((id) => (chat.mutedUsers || []).includes(id))
      if (already) {
        return m.reply(`🔇 +${number} ya está silenciado.`)
      }
      for (const id of ids) {
        if (!(chat.mutedUsers || []).includes(id)) chat.mutedUsers.push(id)
      }
      db.scheduleSave(1000)
      return m.reply(
        [
          `🔇 *Usuario silenciado*`,
          '',
          `+${number} ya no puede enviar mensajes en este grupo.`,
          'El bot borrará sus mensajes automáticamente.',
          '',
          `Para quitar el silencio: *#unmute @usuario*`,
          `— ${config.botName}`
        ].join('\\n')
      )
    }

    // unmute
    const before = chat.mutedUsers.length
    chat.mutedUsers = (chat.mutedUsers || []).filter((item) => !ids.includes(String(item)))
    if (chat.mutedUsers.length === before) {
      return m.reply(`🔊 +${number} no estaba silenciado.`)
    }
    chat.scheduleSave?.(1000) || null
    return m.reply(
      [
        `🔊 *Silencio quitado*`,
        '',
        `+${number} ya puede enviar mensajes de nuevo.`,
        `— ${config.botName}`
      ].join('\\n')
    )
  }
}