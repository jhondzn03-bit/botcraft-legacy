import { muteUser, isMuted, mutedList } from '../../lib/mute-store.js'
import { phoneFromJid, bareJid, cleanPhoneNumber, targetNumber, isOwner } from '../../lib/functions.js'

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
  name: 'mute',
  alias: [],
  category: 'group',
  desc: 'Silenciar a un miembro del grupo',
  usage: '.mute @usuario',
  cooldown: 3,
  group: true,
  admin: true,
  botAdmin: true,

  async run(m, { conn, metadata, text }) {
    const arg = String(text || '').trim().toLowerCase()
    if (arg === 'list' || arg === 'lista') {
      const list = mutedList(m.chat)
      if (!list.length) return m.reply('🔊 No hay usuarios silenciados en este grupo.')
      return m.reply(
        [
          '🔇 *USUARIOS SILENCIADOS*',
          '',
          ...list.map((id, index) => `${index + 1}. +${String(id).split('@')[0]}`),
          '',
          `Total: *${list.length}*`
        ].join('\n')
      )
    }

    const user = m.mentionedJid?.[0] || m.quoted?.sender

    if (!user) return m.reply('⚠️ Etiqueta o responde al mensaje del usuario.')

    if (user === conn.user?.id) return m.reply('❌ No puedes mutear al bot.')

    const ids = resolveIdentifiers(m, text || '', metadata)

    if (isOwner(user) || ids.some((id) => isOwner(id))) {
      return m.reply('❌ No puedes mutear al owner.')
    }

    if (isMuted(m.chat, ids)) {
      return m.reply(`🔇 @${user.split('@')[0]} ya está silenciado.`, { mentions: [user] })
    }

    muteUser(m.chat, ids)

    await m.reply(
      `🔇 @${user.split('@')[0]} ha sido muteado.\n\nSus mensajes serán eliminados automáticamente.`,
      { mentions: [user] }
    )
  }
}