import { unmuteUser, isMuted, mutedList } from '../../lib/mute-store.js'
import { phoneFromJid, bareJid, cleanPhoneNumber, targetNumber } from '../../lib/functions.js'

function resolveIdentifiers(m, text, metadata) {
  const ids = new Set()
  if (m?.mentionedJid?.length) {
    const jid = m.mentionedJid[0]
    ids.add(jid)
    ids.add(bareJid(jid))
    const phone = phoneFromJid(jid, metadata)
    if (phone) {
      ids.add(phone)
      ids.add(`${phone}@s.whatsapp.net`)
    }
  }
  if (m?.quoted?.sender) {
    const jid = m.quoted.sender
    ids.add(jid)
    ids.add(bareJid(jid))
    const phone = phoneFromJid(jid, metadata)
    if (phone) {
      ids.add(phone)
      ids.add(`${phone}@s.whatsapp.net`)
    }
  }
  const typed = cleanPhoneNumber(text || '')
  if (typed && typed.length >= 8) ids.add(typed)
  const tn = targetNumber(m, text || '', metadata)
  if (tn) {
    ids.add(tn)
    ids.add(`${tn}@s.whatsapp.net`)
  }
  return [...ids].filter(Boolean)
}

export default {
  name: 'unmute',
  alias: [],
  category: 'group',
  desc: 'Quitar mute a un miembro',
  usage: '.unmute @usuario',
  cooldown: 3,
  group: true,
  admin: true,
  botAdmin: true,

  async run(m, { conn, metadata, text }) {
    const arg = String(text || '').trim().toLowerCase()
    if (arg === 'all' || arg === 'todos') {
      const list = mutedList(m.chat)
      if (!list.length) return m.reply('🔊 No hay usuarios silenciados en este grupo.')
      unmuteUser(m.chat, list)
      return m.reply(`🔊 Se desmutearon *${list.length}* usuarios.`)
    }

    const user = m.mentionedJid?.[0] || m.quoted?.sender

    if (!user) return m.reply('⚠️ Etiqueta o responde al mensaje del usuario.')

    const ids = resolveIdentifiers(m, text || '', metadata)

    if (!isMuted(m.chat, ids)) {
      return m.reply(`🔊 @${user.split('@')[0]} no estaba silenciado.`, { mentions: [user] })
    }

    unmuteUser(m.chat, ids)

    await m.reply(
      `🔊 @${user.split('@')[0]} ya puede escribir nuevamente.`,
      { mentions: [user] }
    )
  }
}