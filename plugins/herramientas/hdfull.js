import sharp from 'sharp'
import config from '../../config.js'
import { enhanceImage } from '../../lib/image.js'
import { formatBytes } from '../../lib/functions.js'
import { getImageSource } from './hd.js'

export default {
  name: 'hdfull',
  alias: ['hdmax', 'fullhd'],
  category: 'herramientas',
  desc: 'Mejora máxima de una imagen (4×) y la entrega sin compresión',
  usage: 'hdfull (responde a una imagen o pasa un enlace)',
  cooldown: 20,
  async run(m, { text, conn }) {
    const buffer = await getImageSource(m, text)
    if (!buffer) {
      return m.reply(
        [
          `🖼️ *${config.botName}* — HD Full`,
          '',
          'Responde a una *imagen* con *#hdfull* o envía un enlace.',
          'Reescala 4× con enfoque fuerte y la manda como archivo PNG,',
          'así WhatsApp no la vuelve a comprimir.'
        ].join('\n')
      )
    }

    await m.reply(config.messages.wait)
    const before = await sharp(buffer).metadata()
    const enhanced = await enhanceImage(buffer, { scale: 4, sharpen: 1.6 })
    const after = await sharp(enhanced).metadata()

    await conn.sendMessage(
      m.chat,
      {
        document: enhanced,
        mimetype: 'image/png',
        fileName: `spongebob-hdfull-${after.width}x${after.height}.png`,
        caption: [
          '💎 *HD Full 4×*',
          '',
          `▸ Antes: ${before.width}×${before.height}`,
          `▸ Ahora: *${after.width}×${after.height}*`,
          `▸ Peso: ${formatBytes(enhanced.length)}`
        ].join('\n')
      },
      { quoted: m.raw }
    )
  }
}
