import { CURRENCY, economyOf, formatCoins, waitTime } from '../../lib/economy.js'
import { randomInt } from '../../lib/functions.js'

const COOLDOWN = 30 * 60 * 1000

export default {
  name: 'work',
  alias: ['trabajar', 'chamba'],
  category: 'economia',
  desc: 'Trabaja y gana entre 20 y 60 monedas',
  usage: 'work',
  cooldown: 3,
  async run(m, { db }) {
    const user = economyOf(m.sender)
    const now = Date.now()
    const rest = user.lastWork + COOLDOWN - now
    if (rest > 0) {
      return m.reply(`⏳ Estás cansado. Descansa *${waitTime(rest)}* antes de trabajar otra vez.`)
    }
    const pay = randomInt(20, 60)
    user.lastWork = now
    user.coins += pay
    db.scheduleSave(1500)
    return m.reply(`🛠️ Trabajaste y ganaste *${pay}* ${CURRENCY}.\nCartera: *${formatCoins(user.coins)}*.`)
  }
}
