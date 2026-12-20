import sharp from 'sharp'
import config from '../../config.js'
import { upscaleImage } from '../../lib/image.js'
import { getImageSource } from './hd.js'

export default {
  name: 'upscale',
  alias: ['escalar', 'resize'],
  category: 'herramientas',
  desc: 'Mejora una imagen al máximo (2×, 3× o 4×) sin perder calidad',
  usage: 'upscale [2|3|4] (responde a una imagen)',
  cooldown: 15,
  async run(m, { text, conn }) {
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const scaleArg = args.find((item) => /^[2-4]$/.test(item))
    const scale = scaleArg ? Number(scaleArg) : 4

    const buffer = await getImageSource(m, text)
    if (!buffer) {
      return m.reply(
        [
          `🖼️ *${config.botName}* — Upscale`,
          '',
          'Responde a una *imagen* con el comando:',
          '',
          '▸ *#upscale* → 4× (máxima calidad)',
          '▸ *#upscale 2* → 2×',
          '▸ *#upscale 3* → 3×',
          '▸ *#upscale 4* → 4×',
          '',
          '_Se envía como archivo PNG para que WhatsApp no baje la calidad._'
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
        document: result,
        mimetype: 'image/png',
        fileName: `upscale-${scale}x-${after.width}x${after.height}.png`,
        caption: [
          `🔍 *Upscale ${scale}×* · ${before.width}×${before.height} → *${after.width}×${after.height}*`,
          '📎 Va como archivo PNG para conservar toda la calidad.',
          'Ábrelo o descárgalo para ver la versión mejorada.'
        ].join('\n')
      },
      { quoted: m.raw }
    )
  }
}
