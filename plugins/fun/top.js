import config from '../../config.js'
import { formatNumber } from '../../lib/functions.js'

export default {
  name: 'top',
  alias: ['ranking', 'leaderboard'],
  category: 'fun',
  desc: 'Muestra el ranking de usuarios con más XP',
  usage: 'top',
  cooldown: 5,
  async run(m, { db }) {
    const users = Object.entries(db.data.users || {})
      .filter(([, user]) => Number(user.xp || 0) > 0)
      .sort(([, a], [, b]) => Number(b.xp || 0) - Number(a.xp || 0))
      .slice(0, 10)

    if (!users.length) return m.reply('📊 Todavía no hay usuarios con XP. Usa comandos para ganar experiencia.')

    const medals = ['🥇', '🥈', '🥉']
    const lines = users.map(([number, user], index) => {
      const medal = medals[index] || `${index + 1}.`
      return `${medal} +${number} — *${formatNumber(user.xp)}* XP`
    })

    return m.reply(
      [`📊 *RANKING — ${config.botName}*`, '', ...lines, '', '⭐ Sigue usando comandos para subir de nivel.'].join('\n')
    )
  }
}
