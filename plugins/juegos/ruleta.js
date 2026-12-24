import config from '../../config.js'
import { pickRandom } from '../../lib/functions.js'

const PRIZES = [
  '🍀 ¡Suerte bendecida! Ganas 50 XP',
  '🎁 Premio sorpresa: una sticker virtual',
  '😎 Nada esta vez, pero sigues siendo leyenda',
  '💀 Castigo: escribe "soy fan de Cuervo Géminis 🌑"',
  '🔥 Multiplicador x2 en tu siguiente juego',
  '🎉 ¡Jackpot! Eres el favorito del bot'
]

export default {
  name: 'ruleta',
  alias: ['roulette', 'suerte'],
  category: 'juegos',
  desc: 'Gira la ruleta y obtén un premio o castigo',
  usage: 'ruleta',
  cooldown: 5,
  async run(m) {
    const prize = pickRandom(PRIZES)
    await m.reply(
      [
        `🎡 *RULETA — ${config.botName}*`,
        '',
        'Girando...',
        '▱▱▱▱▱▱▱▱▱▱',
        '',
        prize
      ].join('\n')
    )
  }
}
