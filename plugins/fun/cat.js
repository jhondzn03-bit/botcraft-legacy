import config from '../../config.js'
import { getJson } from '../../lib/functions.js'

export default {
  name: 'cat',
  alias: ['gato', 'gatico', 'gatos'],
  category: 'fun',
  desc: 'Envía una foto aleatoria de un gato',
  usage: 'cat',
  cooldown: 4,
  async run(m, { conn }) {
    const data = await getJson('https://api.thecatapi.com/v1/images/search', { timeout: 15000 })
    const url = Array.isArray(data) ? data[0]?.url : null
    if (!url) throw new Error('No pude conseguir la foto del gato. Intenta de nuevo.')
    await conn.sendMessage(
      m.chat,
      { image: { url }, caption: `🐱 *${config.botName}* — Gatito aleatorio` },
      { quoted: m.raw }
    )
  }
}
