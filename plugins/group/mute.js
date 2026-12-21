import config from '../../config.js'
import { digitsOf } from '../../lib/functions.js'

const resolveTarget = (m, text) => {
  const mentioned = m.mentionedJid?.[0]
  if (mentioned) return digitsOf(mentioned)
  const quoted = m.quoted?.sender
  if (quoted) return digitsOf(quoted)
  return digitsOf(text)
}

export default {
  name: 'mute',
  alias: ['unmute'],
  category: 'group',
  desc: 'Silencia a un usuario: el bot borra sus mensajes hasta que se use .unmute',
  usage: 'mute @usuario | unmute @usuario',
  admin: true,
  botAdmin: true,
  group: true,
  cooldown: 3,
  async run(m, { command, text, chat, db }) {
    const number = resolveTarget(m, text)
    if (!number || number.length < 8) {
      return m.reply('✏️ Menciona a un usuario o responde a su mensaje.\\nEjemplo: *#mute @usuario*')
    }

    chat.mutedUsers = Array.isArray(chat.mutedUsers) ? chat.mutedUsers : []

    if (command === 'mute') {
      if (chat.mutedUsers.includes(number)) {
        return m.reply(`🔇 +${number} ya está silenciado.`)
      }
      chat.mutedUsers.push(number)
      db.scheduleSave(1000)
      return m.reply(
        [
          `🔇 *Usuario silenciado*`,
          '',
          `+${number} ya no puede enviar mensajes en este grupo.`,
          'El bot borrará sus mensajes automáticamente.',
          '',
          `Para quitar el silencio: *#unmute @usuario*`,
          `— ${config.botName}`
        ].join('\\n')
      )
    }

    // unmute
    const before = chat.mutedUsers.length
    chat.mutedUsers = chat.mutedUsers.filter((item) => String(item) !== String(number))
    if (chat.mutedUsers.length === before) {
      return m.reply(`🔊 +${number} no estaba silenciado.`)
    }
    chat.scheduleSave?.(1000) || null
    return m.reply(
      [
        `🔊 *Silencio quitado*`,
        '',
        `+${number} ya puede enviar mensajes de nuevo.`,
        `— ${config.botName}`
      ].join('\\n')
    )
  }
}