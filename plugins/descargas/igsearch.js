import config from '../../config.js'

export default {
  name: 'igsearch',
  alias: [],
  category: 'descargas',
  desc: 'Comando igsearch',
  usage: 'igsearch',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.igsearch* disponible. Implementación en progreso.`)
  }
}
