import { CURRENCY, economyOf, formatCoins, totalOf } from '../../lib/economy.js'
import { displayName } from '../../lib/functions.js'

export default {
  name: 'balance',
  alias: ['economyinfo', 'dinero', 'coins', 'saldo', 'cartera'],
  category: 'economia',
  desc: 'Muestra tus monedas, tu banco y tu total',
  usage: 'balance [@usuario]',
  cooldown: 2,
  async run(m, { metadata }) {
    const target = m.mentionedJid?.[0] || m.sender
    const user = economyOf(target)
    const name = displayName(target, metadata)
    return m.reply(
      [
        '╭─ ୨୧ 𝐄𝐜𝐨𝐧𝐨𝐦𝐢𝐚 ‹𝟹  ─ ─ ╮',
        `│˚.${CURRENCY} Usuario: @${name}`,
        `│˚.${CURRENCY} Cartera: ${formatCoins(user.coins)}`,
        `│˚.${CURRENCY} Banco: ${formatCoins(user.bank)}`,
        `│˚.${CURRENCY} Total: ${formatCoins(totalOf(user))}`,
        '╰─ ─ ─ ─ ─ ─ ─ ─ ୨୧ ─ ─ ╯'
      ].join('\n'),
      { mentions: [target] }
    )
  }
}
