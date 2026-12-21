import config from '../../config.js'
import { sameJid } from '../../lib/functions.js'

/**
 * Miembros que se mencionan de forma oculta (mención fantasma).
 * Se excluye el propio bot para no notificarse a sí mismo.
 */
export const hiddenMentions = (participants = [], botId = '') => {
  const list = []
  for (const participant of participants) {
    const id = participant?.id || participant?.phoneNumber
    if (!id) continue
    if (botId && sameJid(id, botId)) continue
    if (!list.includes(id)) list.push(id)
  }
  return list
}

const MEDIA_TYPES = ['imageMessage', 'videoMessage', 'audioMessage', 'documentMessage', 'stickerMessage']

const sendQuotedMedia = async (conn, chat, quoted, mentions) => {
  const type = quoted.mtype
  if (!MEDIA_TYPES.includes(type)) return false
  const payload = quoted.message?.[type] || {}
  const buffer = await quoted.download()
  const caption = quoted.text || ''

  if (type === 'imageMessage') {
    await conn.sendMessage(chat, {
      image: buffer,
      mimetype: payload.mimetype || 'image/jpeg',
      ...(caption ? { caption } : {}),
      mentions
    })
    return true
  }
  if (type === 'videoMessage') {
    await conn.sendMessage(chat, {
      video: buffer,
      mimetype: payload.mimetype || 'video/mp4',
      ...(caption ? { caption } : {}),
      mentions
    })
    return true
  }
  if (type === 'documentMessage') {
    await conn.sendMessage(chat, {
      document: buffer,
      mimetype: payload.mimetype || 'application/octet-stream',
      fileName: payload.fileName || 'documento',
      ...(caption ? { caption } : {}),
      mentions
    })
    return true
  }
  if (type === 'audioMessage') {
    await conn.sendMessage(chat, {
      audio: buffer,
      mimetype: payload.mimetype || 'audio/mpeg',
      ptt: Boolean(payload.ptt)
    })
    // El audio no lleva texto: se avisa con una mención oculta invisible.
    await conn.sendMessage(chat, { text: 'ㅤ', mentions })
    return true
  }
  // Sticker: se reenvía y se avisa con una mención oculta invisible.
  await conn.sendMessage(chat, { sticker: buffer })
  await conn.sendMessage(chat, { text: 'ㅤ', mentions })
  return true
}

export default {
  name: 'n',
  alias: ['notificar', 'fantasma', 'hidetag', 'notify', 'hidelabel'],
  category: 'group',
  desc: 'Envía un texto o reenvía un mensaje respondido con mención oculta a todos (mención fantasma)',
  usage: 'n <texto> | responde a un mensaje con n',
  group: true,
  cooldown: 8,
  async run(m, { text, conn, metadata }) {
    if (!m.isGroup) return m.reply(config.messages.onlyGroup)

    const participants = metadata?.participants || []
    if (!participants.length) return m.reply('⚠️ No pude leer los miembros del grupo.')
    const mentions = hiddenMentions(participants, conn.user?.id)

    // Texto escrito por el usuario: se envía tal cual, con sus saltos de línea.
    const written = String(text ?? '')
    if (written.trim()) {
      return conn.sendMessage(m.chat, { text: written, mentions })
    }

    const quoted = m.quoted
    if (quoted) {
      // Mensaje respondido con archivo: se descarga y se reenvía conservando el pie de foto.
      if (quoted.isMedia) {
        const sent = await sendQuotedMedia(conn, m.chat, quoted, mentions)
        if (sent) return sent
      }
      // Mensaje respondido de texto: se reenvía tal cual, con sus saltos de línea.
      if (quoted.text && quoted.text.trim()) {
        return conn.sendMessage(m.chat, { text: quoted.text, mentions })
      }
    }

    return m.reply(
      [
        '👻 *Mención fantasma*',
        '',
        `▸ *${config.prefix[0]}n tu texto* → envía el texto a todos sin mostrar menciones.`,
        `▸ Responde a un mensaje con *${config.prefix[0]}n* → reenvía ese mensaje a todos.`,
        '',
        'Los saltos de línea y el formato se conservan tal como los escribes.'
      ].join('\n')
    )
  }
}
