import { CURRENCY, economyOf, formatCoins, parseAmount } from '../../lib/economy.js'

export default {
  name: 'deposit',
  alias: ['depositar', 'dep', 'deposito', 'depositod'],
  category: 'economia',
  desc: 'Guarda monedas en el banco',
  usage: 'deposit <cantidad|all>',
  cooldown: 2,
  async run(m, { command, args, db }) {
    const user = economyOf(m.sender)
    const amount = parseAmount(command === 'depositod' ? 'all' : args[0], user.coins)
    if (!amount) return m.reply(`⚙️ Uso: *.deposit <cantidad|all>*\nTienes *${formatCoins(user.coins)}* ${CURRENCY} en cartera.`)
    if (amount > user.coins) return m.reply(`❌ Solo tienes *${formatCoins(user.coins)}* ${CURRENCY} en cartera.`)
    user.coins -= amount
    user.bank += amount
    db.scheduleSave(1500)
    return m.reply(`🏦 Depositaste *${formatCoins(amount)}* ${CURRENCY}.\nBanco: *${formatCoins(user.bank)}* · Cartera: *${formatCoins(user.coins)}*.`)
  }
}
