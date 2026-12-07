import config from '../../config.js'

export default {
  name: 'antilink',
  alias: ['antienlace'],
  category: 'admin',
  desc: 'Activa o desactiva el sistema antienlace del grupo',
  usage: 'antilink <on|off|warn|kick>',
  admin: true,
  botAdmin: true,
  group: true,
  cooldown: 3,
  async run(m, { args, chat, prefix }) {
    const option = (args[0] || '').toLowerCase()

    if (!option || option === 'status') {
      return m.reply(
        [
          `🔗 *ANTIENLACE — ${config.botName}*`,
          '',
          `Estado  : *${chat.antilink ? 'ACTIVADO' : 'DESACTIVADO'}*`,
          `Acción  : *${chat.antilinkAction}*`,
          `Límite  : *${config.security.maxWarn}* advertencias`,
          '',
          `• ${prefix}antilink on`,
          `• ${prefix}antilink off`,
          `• ${prefix}antilink warn`,
          `• ${prefix}antilink kick`
        ].join('\n')
      )
    }

    if (option === 'on') {
      chat.antilink = true
      return m.reply('✅ *Antienlace activado*. Los enlaces serán eliminados y advertidos.')
    }
    if (option === 'off') {
      chat.antilink = false
      return m.reply('🚫 *Antienlace desactivado*.')
    }
    if (option === 'warn' || option === 'kick') {
      chat.antilink = true
      chat.antilinkAction = option
      return m.reply(
        `✅ *Antienlace activado* con acción *${option}*.\n\n${
          option === 'kick' ? 'El infractor será expulsado al primer enlace.' : `El infractor será advertido (máximo ${config.security.maxWarn}).`
        }`
      )
    }

    return m.reply(`✏️ Opción inválida. Usa: *${prefix}antilink on|off|warn|kick*`)
  }
}
