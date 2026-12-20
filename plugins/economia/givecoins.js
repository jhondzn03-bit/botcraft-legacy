import { CURRENCY, economyOf, formatCoins } from '../../lib/economy.js'
import { mentionText } from '../../lib/functions.js'

export default {
  name: 'givecoins',
  alias: ['darcoins', 'givecoin', 'transferir'],
  category: 'economia',
  desc: 'Transfiere monedas a otro usuario (menciona o responde)',
  usage: 'givecoins @usuario <cantidad>',
  cooldown: 3,
  async run(m, { args, metadata, db, isOwner }) {
    const target = m.mentionedJid?.[0] || m.quoted?.sender
    if (!target) {
      return m.reply('⚙️ Uso: *.givecoins @usuario <cantidad>* o responde a su mensaje.')
    }
    if (target === m.sender) return m.reply('❌ No puedes transferirte monedas a ti mismo.')
    const raw = args.find((item) => /^\d+$/.test(item))
    const amount = Number(raw || 0)
    if (!amount) return m.reply('⚙️ Escribe una cantidad válida. Ejemplo: *.givecoins @Ana 50*')
    const sender = economyOf(m.sender)
    if (!isOwner && amount > sender.coins) {
      return m.reply(`❌ Solo tienes *${formatCoins(sender.coins)}* ${CURRENCY} en cartera.`)
    }
    const receiver = economyOf(target)
    if (!isOwner) sender.coins -= amount
    receiver.coins += amount
    db.scheduleSave(1500)
    return m.reply(
      `✅ Transferiste *${formatCoins(amount)}* ${CURRENCY} a ${mentionText(target, metadata)}.`,
      { mentions: [target] }
    )
  }
}
