import sharp from 'sharp'
import config from '../../config.js'
import { upscaleImage } from '../../lib/image.js'
import { getImageSource } from './hd.js'

export default {
  name: 'upscale',
  alias: ['escalar', 'resize'],
  category: 'herramientas',
  desc: 'Escala una imagen 2×, 3× o 4× con interpolación Lanczos',
  usage: 'upscale [2|3|4] (responde a una imagen)',
  cooldown: 15,
  async run(m, { text, conn }) {
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const scaleArg = args.find((item) => /^[2-4]$/.test(item))
    const scale = scaleArg ? Number(scaleArg) : 2

    const buffer = await getImageSource(m, text)
    if (!buffer) {
      return m.reply(
        [
          `🖼️ *${config.botName}* — Upscale`,
          '',
          'Responde a una *imagen* con el comando:',
          '',
          '▸ *#upscale* → 2×',
          '▸ *#upscale 3* → 3×',
          '▸ *#upscale 4* → 4×',
          '',
          '_La imagen nunca supera los 4096 px de ancho._'
        ].join('\n')
      )
    }

    await m.reply(config.messages.wait)
    const before = await sharp(buffer).metadata()
    const result = await upscaleImage(buffer, scale)
    const after = await sharp(result).metadata()

    await conn.sendMessage(
      m.chat,
      {
        image: result,
        mimetype: 'image/png',
        caption: `🔍 *Upscale ${scale}×* · ${before.width}×${before.height} → *${after.width}×${after.height}*`
      },
      { quoted: m.raw }
    )
  }
}
