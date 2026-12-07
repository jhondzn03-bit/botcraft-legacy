import config from '../../config.js'
import { pickRandom } from '../../lib/functions.js'

const ANSWERS = [
  '✅ Definitivamente sí.',
  '✅ Sin duda alguna.',
  '✅ Todo apunta a que sí.',
  '🤔 Probablemente sí.',
  '🤷 No puedo responderte ahora.',
  '🤔 Vuelve a preguntar más tarde.',
  '❌ Mejor no te lo digo.',
  '❌ No cuentes con eso.',
  '❌ Mis fuentes dicen que no.',
  '💀 Absolutamente no.'
]

export default {
  name: '8ball',
  alias: ['bola8', 'oraculo'],
  category: 'fun',
  desc: 'Hazle una pregunta a la bola mágica',
  usage: '8ball <pregunta>',
  cooldown: 2,
  async run(m, { text }) {
    if (!text) return m.reply('🎱 Escribe tu pregunta.\nEjemplo: *#8ball ¿seré millonario?*')
    return m.reply(
      [`🎱 *${config.botName}* — Bola mágica`, '', `❓ ${text}`, '', `🔮 ${pickRandom(ANSWERS)}`].join('\n')
    )
  }
}
