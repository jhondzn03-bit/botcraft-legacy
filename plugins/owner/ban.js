import config from '../../config.js'
import { bareJid, digitsOf } from '../../lib/functions.js'

export default {
  name: 'ban',
  alias: ['unban', 'banlist'],
  category: 'owner',
  desc: 'Bloquea o desbloquea usuarios del bot',
  usage: 'ban <número|mención> | unban <número> | banlist',
  owner: true,
  cooldown: 3,
  async run(m, { command, text, db }) {
    if (command === 'banlist') {
      const banned = Object.entries(db.data.users)
        .filter(([, user]) => user.banned)
        .map(([number]) => `• +${number}`)
      return m.reply(
        banned.length
          ? `🚫 *USUARIOS BLOQUEADOS — ${config.botName}*\n\n${banned.join('\n')}`
          : '✅ No hay usuarios bloqueados.'
      )
    }

    const target = m.mentionedJid?.[0] || m.quoted?.sender || text
    const number = digitsOf(bareJid(target || ''))
    if (!number || number.length < 8) {
      return m.reply('✏️ Menciona a un usuario o escribe su número.')
    }
    if (config.owners.some((owner) => digitsOf(owner.number) === number)) {
      return m.reply('🚫 No puedes bloquear a un propietario.')
    }

    const user = db.user(`${number}@s.whatsapp.net`)
    user.banned = command === 'ban'
    db.scheduleSave(1000)
    return m.reply(
      user.banned
        ? `🚫 +${number} fue bloqueado y ya no puede usar los comandos.`
        : `✅ +${number} fue desbloqueado.`
    )
  }
}
