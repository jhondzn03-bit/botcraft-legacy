import config from '../../config.js'
import { getJson } from '../../lib/functions.js'

export default {
  name: 'dog',
  alias: ['perro', 'perrito', 'perros'],
  category: 'fun',
  desc: 'Envía una foto aleatoria de un perro',
  usage: 'dog',
  cooldown: 4,
  async run(m, { conn }) {
    const data = await getJson('https://dog.ceo/api/breeds/image/random', { timeout: 15000 })
    const url = data?.message
    if (!url) throw new Error('No pude conseguir la foto del perro. Intenta de nuevo.')
    await conn.sendMessage(
      m.chat,
      { image: { url }, caption: `🐶 *${config.botName}* — Perrito aleatorio` },
      { quoted: m.raw }
    )
  }
}
