import config from '../../config.js'

export default {
  name: 'link',
  alias: ['enlace', 'revoke', 'revokeinvite'],
  category: 'group',
  desc: 'Muestra o restablece el enlace de invitación del grupo',
  usage: 'link | revoke',
  admin: true,
  botAdmin: true,
  group: true,
  cooldown: 5,
  async run(m, { command, conn }) {
    if (command === 'revoke' || command === 'revokeinvite') {
      const code = await conn.groupRevokeInvite(m.chat)
      return m.reply(
        `♻️ *Enlace restablecido*\n\nhttps://chat.whatsapp.com/${code}\n\n— ${config.botName}`
      )
    }
    const code = await conn.groupInviteCode(m.chat)
    return m.reply(`🔗 *Enlace de invitación*\n\nhttps://chat.whatsapp.com/${code}\n\n— ${config.botName}`)
  }
}
