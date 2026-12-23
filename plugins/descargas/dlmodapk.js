import config from '../../config.js'

export default {
  name: 'dlmodapk',
  alias: [],
  category: 'descargas',
  desc: 'Comando dlmodapk',
  usage: 'dlmodapk',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.dlmodapk*. Implementación en progreso.`)
  }
}
