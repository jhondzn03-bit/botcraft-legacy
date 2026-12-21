import { unmuteUser } from '../../lib/mute-store.js'

export default {
  name: 'unmute',
  alias: [],
  category: 'group',
  desc: 'Quitar mute a un miembro',
  usage: '.unmute @usuario',
  cooldown: 3,
  group: true,
  admin: true,
  botAdmin: true,

  async run(m, { conn }) {
    const user = m.mentionedJid?.[0] || m.quoted?.sender

    if (!user)
      return m.reply('⚠️ Etiqueta o responde al mensaje del usuario.')

    unmuteUser(m.chat, user)

    await m.reply(
      `🔊 @${user.split('@')[0]} ya puede escribir nuevamente.`,
      { mentions: [user] }
    )
  }
}