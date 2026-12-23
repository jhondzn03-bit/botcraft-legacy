import config from '../../config.js'

export default {
  name: 'logololi',
  alias: [],
  category: 'herramientas',
  desc: 'Comando logololi',
  usage: 'logololi',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.logololi*. Implementación en progreso.`)
  }
}
