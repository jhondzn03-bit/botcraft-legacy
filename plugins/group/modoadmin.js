import config from '../../config.js'
import db from '../../lib/database.js'

export default {
  name: 'modoadmin',
  alias: ['onlyadmin'],
  category: 'admin',
  desc: 'Activa o desactiva el modo donde solo los administradores usan el bot',
  usage: 'modoadmin on|off',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, { args, chat }) {
    const option = String(args[0] || '').toLowerCase()
    if (option === 'on') {
      chat.onlyAdmin = true
      db.scheduleSave(500)
      return m.reply('✅ *Modo admin activado*. Solo administradores pueden usar comandos.')
    }
    if (option === 'off') {
      chat.onlyAdmin = false
      db.scheduleSave(500)
      return m.reply('🚫 *Modo admin desactivado*. Todos pueden usar comandos.')
    }
    return m.reply(
      [
        `👮 *MODO ADMIN — ${config.botName}*`,
        '',
        `Estado: *${chat.onlyAdmin ? 'ACTIVADO' : 'DESACTIVADO'}*`,
        '',
        `• ${config.prefix[0]}modoadmin on`,
        `• ${config.prefix[0]}modoadmin off`
      ].join('\n')
    )
  }
}
