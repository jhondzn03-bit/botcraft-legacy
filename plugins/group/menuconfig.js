import config from '../../config.js'

export default {
  name: 'menuconfig',
  alias: ['configmenu', 'menconfig'],
  category: 'group',
  desc: 'Activa o desactiva el menú configurable en el grupo',
  usage: 'menuconfig [on|off]',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, { chat, text }) {
    if (!chat) return m.reply('⚠️ No pude leer la configuración del grupo.')
    const option = String(text || '').trim().toLowerCase()
    if (option === 'on' || option === 'activar') {
      chat.menuConfig = true
      return m.reply('✅ *Menú configurable ACTIVADO en este grupo.*\n\nAún no elegiste emojis. Usa:\n*.edit menu* 😀😎🔥\n\n_Con .menuconfig off vuelve el menú normal._')
    }
    if (option === 'off' || option === 'desactivar') {
      chat.menuConfig = false
      return m.reply('✅ *Menú configurable DESACTIVADO en este grupo.*')
    }
    return m.reply(`Uso: *.menuconfig on* o *.menuconfig off*\nEstado actual: ${chat.menuConfig ? 'ON' : 'OFF'}`)
  }
}
