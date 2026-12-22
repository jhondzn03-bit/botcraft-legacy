import config from '../../config.js'
import { archiveAllGroups } from '../../lib/chat-tools.js'

export default {
  name: 'archivargrupos',
  alias: ['archivargps', 'archivartodos', 'archivarchats', 'archivarg'],
  category: 'owner',
  desc: 'Archiva todos los grupos del bot de una sola vez',
  usage: 'archivargrupos',
  owner: true,
  cooldown: 5,
  async run(m, { conn }) {
    if (typeof conn?.chatModify !== 'function') {
      return m.reply('❌ Esta conexión no permite archivar chats.')
    }
    await m.react('⏳').catch(() => {})
    let result
    try {
      result = await archiveAllGroups(conn)
    } catch (error) {
      return m.reply(`❌ No se pudieron archivar los grupos: ${error.message || 'error desconocido'}`)
    }
    await m.react(result.failed ? '⚠️' : '✅').catch(() => {})
    if (!result.total) return m.reply('⚠️ No encontré grupos para archivar.')
    return m.reply(
      [
        '╭········「 🗂️ ARCHIVAR GRUPOS 」········',
        `┃ ${config.botEmoji} Grupos: *${result.total}*`,
        `┃ ✅ Archivados: *${result.done}*`,
        `┃ ❌ Fallidos: *${result.failed}*`,
        '╰········⬣',
        '',
        '_Los grupos quedan archivados en WhatsApp._'
      ].join('\n')
    )
  }
}
