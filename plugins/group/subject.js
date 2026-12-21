import config from '../../config.js'

export default {
  name: 'subject',
  alias: ['nombre', 'setname', 'setnombregp'],
  category: 'group',
  desc: 'Muestra o cambia el nombre del grupo',
  usage: 'subject [nuevo nombre]',
  admin: true,
  botAdmin: true,
  group: true,
  cooldown: 5,
  async run(m, { text, conn, metadata }) {
    if (!text) {
      return m.reply(`🏷️ *Nombre del grupo*\n\n${metadata?.subject || 'Sin nombre.'}\n\n— ${config.botName}`)
    }
    await conn.groupUpdateSubject(m.chat, text.slice(0, 100))
    return m.reply(`✅ Nombre del grupo actualizado a *${text.slice(0, 100)}*.\n\n— ${config.botName}`)
  }
}
