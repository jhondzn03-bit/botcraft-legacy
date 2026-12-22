import config from '../../config.js'
import { displayName } from '../../lib/functions.js'

export default {
  name: 'fantasmas',
  alias: ['ghosts', 'inactivoslist'],
  category: 'group',
  desc: 'Lista miembros sin actividad registrada',
  usage: 'fantasmas',
  admin: true,
  group: true,
  cooldown: 8,
  async run(m, { db, metadata }) {
    const participants = metadata?.participants || []
    if (!participants.length) return m.reply('⚠️ No pude leer los miembros del grupo.')

    const ghosts = participants.filter((participant) => {
      const user = db.user(participant.id)
      return !user?.messages && !user?.xp
    })

    if (!ghosts.length) return m.reply('✅ No hay fantasmas detectados en este grupo.')

    const lines = [
      `👻 *FANTASMAS — ${config.botName}*`,
      '',
      ...ghosts.map((participant) => `• @${displayName(participant.id, metadata)}`),
      '',
      `Total: *${ghosts.length}*`
    ]
    return m.reply(lines.join('\n'), { mentions: ghosts.map((p) => p.id) })
  }
}
