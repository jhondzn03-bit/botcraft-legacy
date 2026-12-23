import config from '../../config.js'

export default {
  name: 'download',
  alias: [],
  category: 'descargas',
  desc: 'Comando download',
  usage: 'download',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.download* disponible. Implementación en progreso.`)
  }
}
