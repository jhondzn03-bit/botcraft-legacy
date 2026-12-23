import config from '../../config.js'
import { bareJid, digitsOf } from '../../lib/functions.js'

export default {
  name: 'block',
  alias: ['unblock', 'bloquear', 'desbloquear'],
  category: 'owner',
  desc: 'Bloquea o desbloquea un contacto en WhatsApp',
  usage: 'block <número|mención> | unblock <número>',
  owner: true,
  cooldown: 3,
  async run(m, { command, text, conn }) {
    const unblock = ['unblock', 'desbloquear'].includes(String(command || '').toLowerCase())
    const target = m.mentionedJid?.[0] || m.quoted?.sender || text
    const number = digitsOf(bareJid(target || ''))
    if (!number || number.length < 8) {
      return m.reply('✏️ Menciona a un usuario o escribe su número.\n\n▸ Uso: `.block 50312345678`')
    }
    if (config.owners.some((owner) => digitsOf(owner.number) === number)) {
      return m.reply('🚫 No puedes bloquear a un propietario.')
    }
    if (typeof conn.updateBlockStatus !== 'function') {
      return m.reply('❌ Este socket no permite bloquear contactos.')
    }
    const jid = `${number}@s.whatsapp.net`
    await conn.updateBlockStatus(jid, unblock ? 'unblock' : 'block')
    return m.reply(
      unblock
        ? `✅ Contacto +${number} desbloqueado en WhatsApp.\n\n— ${config.botName}`
        : `🚫 Contacto +${number} bloqueado en WhatsApp.\n\n— ${config.botName}`
    )
  }
}
