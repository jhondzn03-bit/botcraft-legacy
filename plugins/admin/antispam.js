import config from '../../config.js'

export default {
  name: 'antispam',
  alias: ['antiflood'],
  category: 'admin',
  desc: 'Activa o desactiva el control de spam y flood del grupo',
  usage: 'antispam <on|off|status>',
  admin: true,
  botAdmin: true,
  group: true,
  cooldown: 3,
  async run(m, { args, chat, prefix }) {
    const option = (args[0] || '').toLowerCase()

    if (!option || option === 'status') {
      return m.reply(
        [
          `🛡️ *ANTISPAM — ${config.botName}*`,
          '',
          `Estado : *${chat.antispam ? 'ACTIVADO' : 'DESACTIVADO'}*`,
          `Límite : *${config.security.antispamMaxMessages}* mensajes cada ${config.security.antispamWindowMs / 1000}s`,
          `Castigo: advertencia y expulsión al llegar a *${config.security.maxWarn}*`,
          '',
          `• ${prefix}antispam on`,
          `• ${prefix}antispam off`
        ].join('\n')
      )
    }

    if (option === 'on') {
      chat.antispam = true
      return m.reply('✅ *Antispam activado*.')
    }
    if (option === 'off') {
      chat.antispam = false
      return m.reply('🚫 *Antispam desactivado*.')
    }
    return m.reply(`✏️ Opción inválida. Usa: *${prefix}antispam on|off*`)
  }
}
