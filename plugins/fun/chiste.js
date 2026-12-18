import config from '../../config.js'
import { getJson, pickRandom } from '../../lib/functions.js'
import { sendButtons } from '../../lib/buttons.js'

const LOCAL = [
  '¿Qué le dice un pez a otro pez? ¡Nada, nada! 🐟',
  '¿Por qué el libro de matemáticas estaba triste? Porque tenía muchos problemas. 📘',
  '—Doctor, me duele aquí. —Pues no se toque ahí. 😅',
  '¿Cómo se llama el campeón de buceo? ¡Nemo! 🤿',
  '¿Qué hace una abeja en el gimnasio? ¡Zum-ba! 🐝',
  '¿Cuál es el colmo de un electricista? Que su hijo sea un cortocircuito. ⚡'
]

export default {
  name: 'chiste',
  alias: ['joke', 'broma', 'chistes'],
  category: 'fun',
  desc: 'Cuenta un chiste aleatorio',
  usage: 'chiste',
  cooldown: 3,
  async run(m, { conn }) {
    let joke = ''
    try {
      const data = await getJson('https://v2.jokeapi.dev/joke/Any?lang=es&safe-mode', { timeout: 15000 })
      if (data && data.error === false) {
        joke = data.type === 'single' ? data.joke : `${data.setup}\n\n${data.delivery}`
      }
    } catch {
      joke = ''
    }
    if (!joke) joke = pickRandom(LOCAL)
    const text = `😂 *${config.botName}* — Chiste\n\n${joke}`
    if (!conn) return m.reply(text)
    return sendButtons(conn, m.chat, {
      text,
      buttons: [{ text: '😂 Otro chiste', id: 'chiste' }],
      quoted: m.raw
    })
  }
}
