import config from '../../config.js'
import { firstUrl, getJson } from '../../lib/functions.js'

export default {
  name: 'shorturl',
  alias: ['acortar', 'short'],
  category: 'herramientas',
  desc: 'Acorta un enlace con TinyURL',
  usage: 'shorturl <enlace>',
  cooldown: 3,
  async run(m, { text }) {
    const link = firstUrl(text)
    if (!link) return m.reply('🔗 Envía un enlace válido.\nEjemplo: *#shorturl https://example.com/ruta/larga*')
    const short = await getJson(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(link)}`, {
      timeout: 20000
    })
    if (typeof short !== 'string' || !short.startsWith('http')) {
      throw new Error('No se pudo acortar el enlace.')
    }
    return m.reply(`🔗 *${config.botName}* — Enlace acortado\n\n${short}`)
  }
}
