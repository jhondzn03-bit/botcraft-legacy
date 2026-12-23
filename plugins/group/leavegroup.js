import config from '../../config.js'

export default {
  name: 'leavegroup',
  alias: ['leavegc', 'salirgrupo', 'salirgp', 'exitgroup'],
  category: 'group',
  desc: 'Hace que el bot salga del grupo actual',
  usage: 'leavegroup',
  group: true,
  admin: true,
  cooldown: 5,
  async run(m, { conn }) {
    if (typeof conn.groupLeave !== 'function') {
      return m.reply('❌ Este socket no puede salir de grupos.')
    }
    await m.reply(`👋 Saliendo del grupo por orden de administrador...\n\n— ${config.botName}`)
    await new Promise((resolve) => setTimeout(resolve, 800))
    await conn.groupLeave(m.chat)
  }
}
