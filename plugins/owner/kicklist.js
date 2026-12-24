import { splitMessage } from '../../lib/menu.js'
import { listKickedGroups } from '../../lib/kicked-groups.js'

const formatDate = (ts) => {
  const date = new Date(Number(ts) || 0)
  if (Number.isNaN(date.getTime())) return 'sin fecha'
  return date.toLocaleString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
}

export const buildKickList = (groups = []) => {
  if (!groups.length) {
    return ['🐦‍⬛ *GRUPOS DONDE SACARON AL BOT*', '', 'Todavía no hay ninguno registrado.'].join('\n')
  }
  const lines = [
    '🐦‍⬛ *GRUPOS DONDE SACARON AL BOT*',
    '',
    `📋 Total: *${groups.length}*`,
    ''
  ]
  groups.forEach((group, index) => {
    lines.push(`${index + 1}. *${group.subject || 'Sin nombre'}*`)
    lines.push(`   🆔 ${group.jid}`)
    if (group.bot) lines.push(`   🤖 Bot: +${group.bot}`)
    lines.push(`   📅 ${formatDate(group.at)}`)
    lines.push('')
  })
  lines.push('_Historial guardado en data/kicked-groups.json_')
  return lines.join('\n')
}

export default {
  name: 'kicklist',
  alias: ['kicklits', 'expulsados', 'kicklog', 'botkick'],
  category: 'owner',
  desc: 'Muestra todos los grupos donde han sacado al bot',
  usage: 'kicklist',
  owner: true,
  cooldown: 3,
  async run(m) {
    const groups = await listKickedGroups()
    for (const part of splitMessage(buildKickList(groups))) {
      await m.reply(part)
    }
  }
}
