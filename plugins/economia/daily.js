import { CURRENCY, economyOf, formatCoins, waitTime } from '../../lib/economy.js'

const DAY = 24 * 60 * 60 * 1000
const REWARD = 100

export default {
  name: 'daily',
  alias: ['diario', 'recompensa'],
  category: 'economia',
  desc: 'Reclama 100 monedas cada 24 horas',
  usage: 'daily',
  cooldown: 3,
  async run(m, { db }) {
    const user = economyOf(m.sender)
    const now = Date.now()
    const rest = user.lastDaily + DAY - now
    if (rest > 0) {
      return m.reply(`⏳ Ya reclamaste tu recompensa. Vuelve en *${waitTime(rest)}*.`)
    }
    user.lastDaily = now
    user.coins += REWARD
    db.scheduleSave(1500)
    return m.reply(`✅ Recompensa diaria: +${REWARD} ${CURRENCY}\nAhora tienes *${formatCoins(user.coins)}* en cartera.`)
  }
}
