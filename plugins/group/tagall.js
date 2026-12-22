import config from '../../config.js'
import { displayName } from '../../lib/functions.js'

export default {
  name: 'todos',
  alias: ['tagall', 'invocar', 'marcar', 'mencionar', 't'],
  category: 'group',
  desc: 'Invoca a todos los integrantes del grupo con su mensaje',
  usage: 'todos [mensaje]',
  admin: true,
  group: true,
  cooldown: 8,
  async run(m, { text, conn, metadata }) {
    const participants = metadata?.participants || []
    if (!participants.length) return m.reply('⚠️ No pude leer los miembros del grupo.')

    const mentions = participants.map((participant) => participant.id)
    const message = String(text || '').trim() || '📢 *Atención a todos los integrantes.*'
    const line = '═'.repeat(20)

    const body = [
      `╭${line}╮`,
      `┃ ${config.headerEmoji} *${config.botName}*`,
      `╰${line}╯`,
      '',
      `💬 ${message}`,
      '',
      `👥 Integrantes: *${participants.length}*`,
      '',
      '╭•┈┈•┈┈🌟┈•┈┈•',
      ...participants.map((participant) => `│ ꕤ @${displayName(participant.id, metadata)}`),
      '╰─┐ • •ㅤ•',
      '',
      `— *${config.botName}*`
    ].join('\\n')

    return conn.sendMessage(m.chat, { text: body, mentions }, { quoted: m.raw })
  }
}
