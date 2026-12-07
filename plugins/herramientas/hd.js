import sharp from 'sharp'
import config from '../../config.js'
import { enhanceImage } from '../../lib/image.js'
import { firstUrl, getBuffer } from '../../lib/functions.js'

export const getImageSource = async (m, text) => {
  const quoted = m.quoted?.isMedia ? m.quoted : null
  const source = quoted || (m.isMedia ? m : null)
  if (source && /image|sticker/.test(String(source.mtype || ''))) {
    return source.download()
  }
  const url = firstUrl(text)
  if (url) return getBuffer(url)
  return null
}

export default {
  name: 'hd',
  alias: ['enhance', 'mejorar', 'remini'],
  category: 'herramientas',
  desc: 'Mejora una imagen al doble de resolución con más nitidez',
  usage: 'hd (responde a una imagen o pasa un enlace)',
  cooldown: 12,
  async run(m, { text, conn }) {
    const buffer = await getImageSource(m, text)
    if (!buffer) {
      return m.reply(
        [
          `🖼️ *${config.botName}* — HD`,
          '',
          'Responde a una *imagen* con *#hd* o envía un enlace.',
          'La imagen se reescala al doble y se le aplica enfoque.',
          '',
          '▸ *#hd* → 2×',
          '▸ *#hdfull* → 4× con acabado más fuerte',
          '▸ *#upscale 3* → multiplicador manual'
        ].join('\n')
      )
    }

    await m.reply(config.messages.wait)
    const before = await sharp(buffer).metadata()
    const enhanced = await enhanceImage(buffer, { scale: 2, sharpen: 1.2 })
    const after = await sharp(enhanced).metadata()

    await conn.sendMessage(
      m.chat,
      {
        image: enhanced,
        mimetype: 'image/png',
        caption: `✨ *HD 2×* · ${before.width}×${before.height} → *${after.width}×${after.height}*`
      },
      { quoted: m.raw }
    )
  }
}
