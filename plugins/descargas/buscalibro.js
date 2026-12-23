import config from '../../config.js'

export default {
  name: 'buscalibro',
  alias: [],
  category: 'descargas',
  desc: 'Comando buscalibro',
  usage: 'buscalibro',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.buscalibro* disponible. Implementación en progreso.`)
  }
}
