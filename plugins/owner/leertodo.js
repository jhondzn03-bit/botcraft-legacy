import config from '../../config.js'
import { readAllChats } from '../../lib/chat-tools.js'

export default {
  name: 'leertodo',
  alias: ['leertodos', 'leermensajes', 'marcartodo', 'marcarleertodo', 'leertodoschats'],
  category: 'owner',
  desc: 'Marca todos los chats y mensajes como leídos de golpe',
  usage: 'leertodo',
  owner: true,
  cooldown: 5,
  async run(m, { conn, db }) {
    if (typeof conn?.chatModify !== 'function') {
      return m.reply('❌ Esta conexión no permite marcar chats como leídos.')
    }
    await m.react('⏳').catch(() => {})
    let result
    try {
      result = await readAllChats(conn, db)
    } catch (error) {
      return m.reply(`❌ No se pudieron leer los chats: ${error.message || 'error desconocido'}`)
    }
    await m.react(result.failed ? '⚠️' : '✅').catch(() => {})
    if (!result.total) return m.reply('⚠️ No encontré chats para marcar como leídos.')
    return m.reply(
      [
        '╭········「 📖 LEER TODO 」········',
        `┃ ${config.botEmoji} Chats revisados: *${result.total}*`,
        `┃ ✅ Marcados como leídos: *${result.done}*`,
        `┃ ❌ Fallidos: *${result.failed}*`,
        '╰········⬣',
        '',
        '_Los chats quedan sin mensajes pendientes._'
      ].join('\n')
    )
  }
}
