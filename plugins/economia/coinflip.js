import { CURRENCY, economyOf, formatCoins } from '../../lib/economy.js'
import { randomInt } from '../../lib/functions.js'

export default {
  name: 'coinflip',
  alias: ['cf', 'caraocruz'],
  category: 'economia',
  desc: 'Apuesta monedas a cara o cruz',
  usage: 'coinflip <cantidad> [cara|cruz]',
  cooldown: 3,
  async run(m, { args, db }) {
    const amount = Number(String(args[0] || '').replace(/\D/g, ''))
    const pick = ['cara', 'cruz'].includes(String(args[1] || '').toLowerCase())
      ? String(args[1]).toLowerCase()
      : 'cara'
    if (!amount) return m.reply('⚙️ Uso: *.coinflip <cantidad> [cara|cruz]*')
    const user = economyOf(m.sender)
    if (amount > user.coins) return m.reply(`❌ Solo tienes *${formatCoins(user.coins)}* ${CURRENCY} en cartera.`)
    const result = randomInt(0, 2) === 0 ? 'cara' : 'cruz'
    if (result === pick) {
      user.coins += amount
      db.scheduleSave(1500)
      return m.reply(`🪙 Salió *${result}*. ¡Ganaste *${formatCoins(amount)}* ${CURRENCY}!\nCartera: *${formatCoins(user.coins)}*.`)
    }
    user.coins -= amount
    db.scheduleSave(1500)
    return m.reply(`🪙 Salió *${result}*. Perdiste *${formatCoins(amount)}* ${CURRENCY}.\nCartera: *${formatCoins(user.coins)}*.`)
  }
}
