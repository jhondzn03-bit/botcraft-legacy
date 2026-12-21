import config from '../../config.js'
import db from '../../lib/database.js'

export default {
  name: 'audio',
  alias: ['sonido'],
  category: 'admin',
  desc: 'Activa o desactiva el audio de los mensajes de bienvenida del grupo',
  usage: 'audio on|off',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, { args, chat }) {
    const option = String(args[0] || '').toLowerCase()
    if (option === 'on') {
      chat.audio = true
      db.scheduleSave(500)
      return m.reply('✅ *Audio activado* en este grupo.')
    }
    if (option === 'off') {
      chat.audio = false
      db.scheduleSave(500)
      return m.reply('🚫 *Audio desactivado* en este grupo.')
    }
    return m.reply(
      [
        `🔊 *AUDIO — ${config.botName}*`,
        '',
        `Estado: *${chat.audio ? 'ACTIVADO' : 'DESACTIVADO'}*`,
        '',
        `• ${config.prefix[0]}audio on`,
        `• ${config.prefix[0]}audio off`
      ].join('\n')
    )
  }
}
