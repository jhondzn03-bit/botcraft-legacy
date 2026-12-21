import { muteUser } from '../../lib/mute-store.js'

export default {
  name: 'mute',
  alias: [],
  category: 'group',
  desc: 'Silenciar a un miembro del grupo',
  usage: '.mute @usuario',
  cooldown: 3,
  group: true,
  admin: true,
  botAdmin: true,

  async run(m, { conn }) {
    const user = m.mentionedJid?.[0] || m.quoted?.sender

    if (!user)
      return m.reply('⚠️ Etiqueta o responde al mensaje del usuario.')

    if (user === conn.user.id)
      return m.reply('❌ No puedes mutear al bot.')

    muteUser(m.chat, user)

    await m.reply(
      `🔇 @${user.split('@')[0]} ha sido muteado.\n\nSus mensajes serán eliminados automáticamente.`,
      { mentions: [user] }
    )
  }
}