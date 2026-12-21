import { CURRENCY, economyOf, formatCoins, parseAmount } from '../../lib/economy.js'

export default {
  name: 'withdraw',
  alias: ['retirar', 'retiro', 'ret', 'retirod'],
  category: 'economia',
  desc: 'Saca monedas del banco a la cartera',
  usage: 'withdraw <cantidad|all>',
  cooldown: 2,
  async run(m, { command, args, db }) {
    const user = economyOf(m.sender)
    const amount = parseAmount(command === 'retirod' ? 'all' : args[0], user.bank)
    if (!amount) return m.reply(`⚙️ Uso: *.withdraw <cantidad|all>*\nTienes *${formatCoins(user.bank)}* ${CURRENCY} en el banco.`)
    if (amount > user.bank) return m.reply(`❌ Solo tienes *${formatCoins(user.bank)}* ${CURRENCY} en el banco.`)
    user.bank -= amount
    user.coins += amount
    db.scheduleSave(1500)
    return m.reply(`🏧 Retiraste *${formatCoins(amount)}* ${CURRENCY}.\nCartera: *${formatCoins(user.coins)}* · Banco: *${formatCoins(user.bank)}*.`)
  }
}
