import config from '../../config.js'

export default {
  name: 'desc',
  alias: ['descripcion'],
  category: 'group',
  desc: 'Muestra o cambia la descripción del grupo',
  usage: 'desc [nueva descripción]',
  admin: true,
  botAdmin: true,
  group: true,
  cooldown: 5,
  async run(m, { text, conn, metadata }) {
    if (!text) {
      return m.reply(
        `📝 *Descripción del grupo*\n\n${metadata?.desc || 'Sin descripción.'}\n\n— ${config.botName}`
      )
    }
    await conn.groupUpdateDescription(m.chat, text)
    return m.reply(`✅ Descripción del grupo actualizada.\n\n— ${config.botName}`)
  }
}
