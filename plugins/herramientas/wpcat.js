import config from '../../config.js'

export default {
  name: 'wpcat',
  alias: [],
  category: 'herramientas',
  desc: 'Comando wpcat',
  usage: 'wpcat',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.wpcat*. Implementación en progreso.`)
  }
}
