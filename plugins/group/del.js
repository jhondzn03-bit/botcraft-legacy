import config from '../../config.js'

export default {
  name: 'del',
  alias: ['borrar'],
  category: 'group',
  desc: 'Borra el mensaje que respondas (solo administradores del grupo)',
  usage: 'del (responde a un mensaje)',
  admin: true,
  botAdmin: true,
  group: true,
  cooldown: 3,
  async run(m, { conn }) {
    const quoted = m.quoted
    if (!quoted?.id) return m.reply(`🗑️ Responde al mensaje que quieres borrar con *${config.prefix[0]}del*.`)
    await conn.sendMessage(m.chat, {
      delete: {
        remoteJid: m.chat,
        fromMe: false,
        id: quoted.id,
        participant: quoted.sender
      }
    })
  }
}
