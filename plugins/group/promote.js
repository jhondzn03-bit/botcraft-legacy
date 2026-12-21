import config from '../../config.js'
import { mentionText, resolveTargetJid } from '../../lib/functions.js'

const update = async (m, { text, conn, command, metadata }) => {
  const target = resolveTargetJid(m, text)
  if (!target) return m.reply('✏️ Menciona o responde al mensaje del usuario.')
  const action = ['demote', 'quitaradmin', 'degradar'].includes(command) ? 'demote' : 'promote'
  await conn.groupParticipantsUpdate(m.chat, [target], action)
  const label = action === 'promote' ? 'ascendido a administrador' : 'degradado de administrador'
  return m.reply(`✅ ${mentionText(target, metadata)} fue ${label}.\n\n— ${config.botName}`, { mentions: [target] })
}

export default {
  name: 'promote',
  alias: ['promover', 'demote', 'degradar', 'daradmin', 'quitaradmin'],
  category: 'group',
  desc: 'Da o quita el rango de administrador a un miembro',
  usage: 'promote @usuario | demote @usuario',
  admin: true,
  botAdmin: true,
  group: true,
  cooldown: 3,
  run: update
}
