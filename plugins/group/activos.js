import config from '../../config.js'
import { formatNumber } from '../../lib/functions.js'

export default {
  name: 'activos',
  alias: ['topactivos'],
  category: 'admin',
  desc: 'Muestra los usuarios más activos del bot (top por experiencia)',
  usage: 'activos',
  cooldown: 5,
  async run(m, { db }) {
    const users = Object.entries(db.data.users || {})
      .map(([id, user]) => ({ id, xp: Number(user.xp || 0), messages: Number(user.messages || 0) }))
      .filter((item) => item.xp > 0)
      .sort((a, b) => b.xp - a.xp)
      .slice(0, 10)

    if (!users.length) return m.reply('📊 Todavía no hay actividad registrada.')

    const medals = ['🥇', '🥈', '🥉']
    const lines = users.map(
      (user, index) =>
        `${medals[index] || `${index + 1}.`} +${user.id} — *${formatNumber(user.xp)}* XP`
    )
    return m.reply(
      [
        `📊 *USUARIOS ACTIVOS — ${config.botName}*`,
        '',
        ...lines,
        '',
        'El ranking se basa en la experiencia ganada usando comandos.'
      ].join('\n')
    )
  }
}
