import config from '../../config.js'

export default {
  name: 'sc',
  alias: [],
  category: 'descargas',
  desc: 'Comando sc',
  usage: 'sc',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.sc* disponible. Implementación en progreso.`)
  }
}
