import config from '../../config.js'
import { createSticker } from '../../lib/sticker.js'
import { firstUrl, getBuffer } from '../../lib/functions.js'
import { saveActionSticker } from '../../lib/group-stickers.js'

export default {
  name: 'sticker',
  alias: ['s', 'stiker', 'figu'],
  category: 'stickers',
  desc: 'Convierte una imagen, video o sticker en sticker de Fondo de Bikini 🧽',
  usage: 'sticker (responde a una imagen/video) | sticker <enlace de imagen>',
  cooldown: 5,
  async run(m, { text, conn, isAdmin, isOwner, chat }) {
    const option = String(text || '').trim().toLowerCase()
    const isSticker = m.quoted?.mtype === 'stickerMessage'

    // .s kick: guarda un sticker de administración para expulsar.
    if (option === 'kick') {
      if (!m.isGroup) return m.reply('🚫 El sticker de kick solo funciona en grupos.')
      if (!isAdmin && !isOwner) return m.reply('🚫 Solo los administradores pueden configurar el sticker de kick.')
      if (!isSticker) {
        return m.reply('🩹 Responde a un *sticker* con *#s kick* para guardarlo como sticker de expulsión.')
      }
      const stickerBuffer = await m.quoted.download()
      if (!chat) return m.reply('⚠️ No pude leer la configuración de este grupo.')
      await saveActionSticker(chat, 'kick', stickerBuffer)
      return m.reply(
        '✅ Sticker para *kick* guardado en este grupo.\nMándalo respondiendo al mensaje de una persona para expulsarla 🚫.'
      )
    }

    const quoted = m.quoted?.isMedia ? m.quoted : null
    const source = quoted || (m.isMedia ? m : null)
    const url = firstUrl(text)

    let buffer
    let animated = false

    if (source) {
      buffer = await source.download()
      animated = source.mtype === 'videoMessage' || Boolean(source.message?.stickerMessage?.isAnimated)
    } else if (url) {
      buffer = await getBuffer(url)
    } else {
      return m.reply(
        `🩹 *${config.botName}* — Stickers\n\nResponde a una imagen, video o sticker con *#sticker*, o envía un enlace de imagen.`
      )
    }

    await m.reply(config.messages.wait)
    const sticker = await createSticker(buffer, { animated })
    await conn.sendMessage(m.chat, { sticker }, { quoted: m.raw })
  }
}
