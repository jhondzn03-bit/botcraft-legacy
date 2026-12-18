import config from '../../config.js'
import { displayName } from '../../lib/functions.js'

export default {
  name: 'admins',
  alias: ['administradores', 'listaadmins'],
  category: 'group',
  desc: 'Muestra la lista de administradores del grupo',
  usage: 'admins',
  group: true,
  cooldown: 4,
  async run(m, { conn, metadata }) {
    const admins = (metadata?.participants || []).filter(
      (participant) => participant.admin === 'admin' || participant.admin === 'superadmin'
    )
    if (!admins.length) return m.reply('⚠️ No pude leer los administradores del grupo.')

    const mentions = admins.map((participant) => participant.id)
    const lines = admins.map(
      (participant) =>
        `│ ${participant.admin === 'superadmin' ? '👑' : '🛡️'} @${displayName(participant.id, metadata)}`
    )

    return conn.sendMessage(
      m.chat,
      {
        text: [
          `╭─── *ADMINS* · ${config.botName} ───╮`,
          ...lines,
          '╰────────────────────╯',
          '',
          `👥 Total: *${admins.length}*`
        ].join('\n'),
        mentions
      },
      { quoted: m.raw }
    )
  }
}
