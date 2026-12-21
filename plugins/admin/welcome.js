import config from '../../config.js'
import db from '../../lib/database.js'

export default {
  name: 'welcome',
  alias: [
    'bienvenida',
    'goodbye',
    'despedida',
    'setwelcome',
    'setgoodbye',
    'setbienvenida',
    'setdespedida',
    'testebienvenida',
    'testedespedida'
  ],
  category: 'admin',
  desc: 'Activa, desactiva y personaliza los mensajes de bienvenida y despedida',
  usage: 'welcome <on|off|status> | setwelcome <texto> | goodbye <on|off> | setgoodbye <texto>',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, { command, args, text, chat, prefix, metadata }) {
    const option = (args[0] || '').toLowerCase()
    const isGoodbye = command === 'goodbye' || command === 'despedida' || command === 'setgoodbye'

    if (command === 'testebienvenida' || command === 'testedespedida') {
      const bye = command === 'testedespedida'
      const template = bye ? chat.goodbyeText : chat.welcomeText
      const mention = `@${String(m.senderNumber || m.sender).split('@')[0]}`
      const preview = template
        ? template
            .replace(/[@#]user/g, mention)
            .replace(/[@#]group/g, metadata?.subject || 'este grupo')
            .replace(/[@#]count/g, String(metadata?.participants?.length || 1))
            .replace(/[@#]bot/g, config.botName)
        : [
            `╭${'═'.repeat(22)}╮`,
            `┃  ${config.headerEmoji}  *${config.botName}*`,
            `╰${'═'.repeat(22)}╯`,
            '',
            bye
              ? `👋 ${mention} ha salido del grupo.`
              : `👋 ¡Bienvenido/a ${mention} a ${metadata?.subject || 'este grupo'}!`,
            '',
            `— ${config.botName}`
          ].join('\n')
      return m.reply(preview, { mentions: [m.sender] })
    }

    if (command === 'setwelcome' || command === 'setgoodbye' || command === 'setbienvenida' || command === 'setdespedida') {
      if (command === 'setbienvenida') command = 'setwelcome'
      if (command === 'setdespedida') command = 'setgoodbye'
      if (!text) {
        return m.reply(
          [
            `✏️ Escribe el mensaje nuevo.`,
            '',
            'Variables disponibles:',
            '• @user / #user   → menciona al usuario',
            '• @group / #group → nombre del grupo',
            '• @count / #count → cantidad de miembros',
            '• @bot / #bot     → nombre del bot',
            '',
            `Ejemplo: *${prefix}setwelcome Bienvenido @user a @group 🎉*`
          ].join('\n')
        )
      }
      if (isGoodbye || command === 'setgoodbye') chat.goodbyeText = text
      else chat.welcomeText = text
      db.scheduleSave(500)
      return m.reply(`✅ Mensaje de ${isGoodbye ? 'despedida' : 'bienvenida'} guardado.`)
    }

    if (command === 'welcome' || command === 'bienvenida') {
      if (option === 'on') {
        chat.welcome = true
        db.scheduleSave(500)
        return m.reply('✅ *Bienvenidas activadas*.')
      }
      if (option === 'off') {
        chat.welcome = false
        db.scheduleSave(500)
        return m.reply('🚫 *Bienvenidas desactivadas*.')
      }
      return m.reply(
        [
          `👋 *BIENVENIDAS — ${config.botName}*`,
          '',
          `Estado : *${chat.welcome ? 'ACTIVADO' : 'DESACTIVADO'}*`,
          `Mensaje: ${chat.welcomeText ? 'personalizado' : 'predeterminado'}`,
          '',
          `• ${prefix}welcome on`,
          `• ${prefix}welcome off`,
          `• ${prefix}setwelcome <texto>`
        ].join('\n')
      )
    }

    if (command === 'goodbye' || command === 'despedida') {
      if (option === 'on') {
        chat.goodbye = true
        db.scheduleSave(500)
        return m.reply('✅ *Despedidas activadas*.')
      }
      if (option === 'off') {
        chat.goodbye = false
        db.scheduleSave(500)
        return m.reply('🚫 *Despedidas desactivadas*.')
      }
      return m.reply(
        [
          `👋 *DESPEDIDAS — ${config.botName}*`,
          '',
          `Estado : *${chat.goodbye ? 'ACTIVADO' : 'DESACTIVADO'}*`,
          `Mensaje: ${chat.goodbyeText ? 'personalizado' : 'predeterminado'}`,
          '',
          `• ${prefix}goodbye on`,
          `• ${prefix}goodbye off`,
          `• ${prefix}setgoodbye <texto>`
        ].join('\n')
      )
    }

    return m.reply(`✏️ Usa: *${prefix}welcome on|off* o *${prefix}goodbye on|off*`)
  }
}
