import config from '../../config.js'
import { displayName, isOwner, isGroupAdmin } from '../../lib/functions.js'

export default {
  name: 'kickfantasmas',
  alias: ['kickghosts', 'kickinactivos'],
  category: 'group',
  desc: 'Expulsa a los miembros sin actividad registrada',
  usage: 'kickfantasmas',
  admin: true,
  botAdmin: true,
  group: true,
  cooldown: 8,
  async run(m, { db, metadata, conn }) {
    const participants = metadata?.participants || []
    if (!participants.length) return m.reply('⚠️ No pude leer los miembros del grupo.')

    const ghosts = participants.filter((participant) => {
      const user = db.user(participant.id)
      return !user?.messages && !user?.xp
    })

    const targets = ghosts
      .map((p) => p.id)
      .filter((id) => !isOwner(id) && !isGroupAdmin(metadata, id))

    if (!targets.length) return m.reply('✅ No hay fantasmas expulsables.')

    try {
      await conn.groupParticipantsUpdate(m.chat, targets, 'remove')
      return m.reply(`✅ Expulsados *${targets.length}* fantasmas.`)
    } catch (error) {
      return m.reply(`⚠️ Error: ${String(error.message || error).slice(0, 120)}`)
    }
  }
}
