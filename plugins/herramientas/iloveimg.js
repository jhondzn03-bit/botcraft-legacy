import sharp from 'sharp'
import config from '../../config.js'
import { upscaleImage } from '../../lib/image.js'
import { formatBytes } from '../../lib/functions.js'
import { getImageSource } from './hd.js'

const helpText = () =>
  [
    `✨ *${config.botName} — ILOVEIMG*`,
    '',
    'Aumenta la resolución de una imagen 2× o 4×.',
    '',
    '• Responde a una imagen con *.iloveimg* — escala 2×.',
    '• *.iloveimg 4* — escala 4×.',
    '• *.iloveimg <url>* — desde un enlace.',
    '• *.iloveimg 4 <url>* — enlace a 4×.',
    '',
    'Solo acepta JPG/JPEG y PNG.'
  ].join('\n')

export default {
  name: 'iloveimg',
  alias: ['upimg', 'mejorarimg', 'aiupscale'],
  category: 'herramientas',
  desc: 'Aumenta la resolución de una imagen 2× o 4×',
  usage: 'iloveimg [2|4] (responde a una imagen) · iloveimg 4 <url>',
  cooldown: 15,
  async run(m, { args, text, conn }) {
    const tokens = (args || []).map((item) => String(item).toLowerCase())
    const scaleArg = tokens.find((item) => item === '2' || item === '4')
    const scale = scaleArg ? Number(scaleArg) : 2

    if (/^(ayuda|help)$/.test(tokens[0] || '') && !m.quoted?.isMedia && !m.isMedia) {
      return m.reply(helpText())
    }

    const buffer = await getImageSource(m, text).catch(() => null)
    if (!buffer) return m.reply(helpText())

    const before = await sharp(buffer, { failOn: 'none' }).metadata().catch(() => ({}))
    if (before.format && !['jpeg', 'png'].includes(String(before.format).toLowerCase())) {
      return m.reply('❌ Solo acepto imágenes *JPG/JPEG* y *PNG*.')
    }

    await m.reply(config.messages.wait)
    const result = await upscaleImage(buffer, scale)
    const after = await sharp(result).metadata()

    await conn.sendMessage(
      m.chat,
      {
        image: result,
        mimetype: 'image/png',
        caption: [
          `✨ *ILOVEIMG ${scale}×* · ${config.botName}`,
          '',
          `▸ Antes: ${before.width || '?'}×${before.height || '?'}`,
          `▸ Ahora: *${after.width}×${after.height}*`,
          `▸ Peso: ${formatBytes(result.length)}`
        ].join('\n')
      },
      { quoted: m.raw }
    )
  }
}
