import config from '../../config.js'
import { createSticker } from '../../lib/sticker.js'
import { firstUrl, getBuffer } from '../../lib/functions.js'

export default {
  name: 'sticker',
  alias: ['s', 'stiker', 'figu'],
  category: 'stickers',
  desc: 'Convierte una imagen, video o sticker en sticker de BOTCRAFT LEGACY',
  usage: 'sticker (responde a una imagen/video) | sticker <enlace de imagen>',
  cooldown: 5,
  async run(m, { text, conn }) {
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
