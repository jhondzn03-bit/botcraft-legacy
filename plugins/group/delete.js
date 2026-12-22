export default {
  name: 'delete',
  alias: ['borrarmsg', 'delmsg'],
  category: 'group',
  desc: 'Borra un mensaje respondido (admin)',
  usage: 'delete (responde a un mensaje)',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, { conn }) {
    if (!m.quoted?.id) return m.reply('⚠️ Responde al mensaje que quieres borrar.')
    const key = {
      remoteJid: m.chat,
      id: m.quoted.id,
      fromMe: Boolean(m.quoted.fromMe),
      participant: m.quoted.sender
    }
    try {
      await conn.sendMessage(m.chat, { delete: key })
      return m.reply('🗑️ Mensaje borrado.')
    } catch (error) {
      return m.reply(`⚠️ No pude borrar el mensaje: ${String(error.message || error).slice(0, 120)}`)
    }
  }
}
