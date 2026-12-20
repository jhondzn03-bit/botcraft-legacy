import { CURRENCY, economyOf, formatCoins, totalOf } from '../../lib/economy.js'
import { db } from '../../lib/database.js'

export default {
  name: 'economyboard',
  alias: ['baltop', 'topcoins', 'topdinero'],
  category: 'economia',
  desc: 'Muestra los usuarios con más monedas',
  usage: 'economyboard',
  cooldown: 3,
  async run(m) {
    const rows = Object.values(db.data.users || {})
      .map((user) => ({ id: user.jid || user.number || '', total: totalOf(user) }))
      .filter((row) => row.total > 0)
      .sort((a, b) => b.total - a.total)
      .slice(0, 10)
    if (!rows.length) return m.reply('📊 Todavía nadie tiene monedas. Empieza con *.daily*.')
    const medals = ['🥇', '🥈', '🥉']
    const lines = rows.map(
      (row, index) => `│˚.${medals[index] || '▫️'} @${String(row.id).split('@')[0]} — ${formatCoins(row.total)} ${CURRENCY}`
    )
    return m.reply(
      [
        '╭─ ୨୧ 𝐄𝐜𝐨𝐧𝐨𝐦𝐢𝐚 ‹𝟹  ─ ─ ╮',
        ...lines,
        '╰─ ─ ─ ─ ─ ─ ─ ─ ୨୧ ─ ─ ╯'
      ].join('\n')
    )
  }
}
