import config from '../../config.js'

export default {
  name: 'mute',
  alias: ['unmute', 'cerrar', 'abrir'],
  category: 'group',
  desc: 'Cierra o abre el grupo (solo administradores pueden escribir)',
  usage: 'mute | unmute',
  admin: true,
  botAdmin: true,
  group: true,
  cooldown: 5,
  async run(m, { command, conn }) {
    const close = command === 'mute' || command === 'cerrar'
    await conn.groupSettingUpdate(m.chat, close ? 'announcement' : 'not_announcement')
    return m.reply(
      close
        ? `🔒 *Grupo cerrado*\n\nSolo los administradores pueden enviar mensajes.\n\n— ${config.botName}`
        : `🔓 *Grupo abierto*\n\nTodos los miembros pueden enviar mensajes.\n\n— ${config.botName}`
    )
  }
}
