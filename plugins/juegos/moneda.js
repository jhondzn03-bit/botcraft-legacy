import config from '../../config.js'
import { randomInt } from '../../lib/functions.js'

export default {
  name: 'moneda',
  alias: ['coinflip', 'caraocruz'],
  category: 'juegos',
  desc: 'Lanza una moneda al aire',
  usage: 'moneda',
  cooldown: 2,
  async run(m) {
    const result = randomInt(0, 2) === 0 ? '🪙 *Cara*' : '🪙 *Cruz*'
    await m.reply(`🎲 *${config.botName}* — Moneda\n\n${result}`)
  }
}
