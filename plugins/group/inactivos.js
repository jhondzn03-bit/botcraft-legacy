import config from '../../config.js'
import { displayName } from '../../lib/functions.js'
import { isOwner, isGroupAdmin } from '../../lib/functions.js'

export default {
  name: 'inactivos',
  alias: ['inactive'],
  category: 'group',
  desc: 'Lista o expulsa miembros inactivos',
  usage: 'inactivos [list|kick]',
  admin: true,
  botAdmin: true,
  group: true,
  cooldown: 8,
  async run(m, { db, metadata, conn, text }) {
    const participants = metadata?.participants || []
    if (!participants.length) return m.reply('⚠️ No pude leer los miembros del grupo.')

    const inactive = participants.filter((participant) => {
      const user = db.user(participant.id)
      return !user?.messages && !user?.xp
    })

    const action = String(text || '').trim().toLowerCase()
    if (action === 'kick' || action === 'expulsar') {
      if (!inactive.length) return m.reply('✅ No hay inactivos para expulsar.')
      const targets = inactive
        .map((p) => p.id)
        .filter((id) => !isOwner(id) && !isGroupAdmin(metadata, id))
      if (!targets.length) return m.reply('⚠️ No hay inactivos expulsables (admins/owner).')
      try {
        await conn.groupParticipantsUpdate(m.chat, targets, 'remove')
        return m.reply(`✅ Expulsados *${targets.length}* inactivos.`)
      } catch (error) {
        return m.reply(`⚠️ Error: ${String(error.message || error).slice(0, 120)}`)
      }
    }

    if (!inactive.length) return m.reply('✅ No hay miembros inactivos.')
    const lines = [
      `💤 *INACTIVOS — ${config.botName}*`,
      '',
      ...inactive.map((p) => `• @${displayName(p.id, metadata)}`),
      '',
      `Total: *${inactive.length}*`,
      'Usa *.inactivos kick* para expulsarlos.'
    ]
    return m.reply(lines.join('\n'), { mentions: inactive.map((p) => p.id) })
  }
}
