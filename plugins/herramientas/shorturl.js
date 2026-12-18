import config from '../../config.js'
import { firstUrl, getJson } from '../../lib/functions.js'

export default {
  name: 'shorturl',
  alias: ['acortar', 'short'],
  category: 'herramientas',
  desc: 'Acorta un enlace con TinyURL o is.gd',
  usage: 'shorturl <enlace>',
  cooldown: 3,
  async run(m, { text }) {
    const link = firstUrl(text)
    if (!link) return m.reply('🔗 Envía un enlace válido.\nEjemplo: *#shorturl https://example.com/ruta/larga*')

    let short = ''
    try {
      const data = await getJson(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(link)}`, {
        timeout: 20000
      })
      if (typeof data === 'string' && data.startsWith('http')) short = data.trim()
    } catch {
      short = ''
    }

    // Respaldo gratuito sin clave: is.gd.
    if (!short) {
      try {
        const data = await getJson(
          `https://is.gd/create.php?format=simple&url=${encodeURIComponent(link)}`,
          { timeout: 20000 }
        )
        if (typeof data === 'string' && data.startsWith('http')) short = data.trim()
      } catch {
        short = ''
      }
    }

    if (!short) throw new Error('No se pudo acortar el enlace. Intenta de nuevo en unos segundos.')
    return m.reply(`🔗 *${config.botName}* — Enlace acortado\n\n${short}`)
  }
}
