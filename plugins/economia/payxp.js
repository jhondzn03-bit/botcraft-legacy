import config from '../../config.js'

export default {
  name: 'payxp',
  alias: [],
  category: 'economia',
  desc: 'Comando payxp',
  usage: 'payxp',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.payxp*. Implementación en progreso.`)
  }
}
