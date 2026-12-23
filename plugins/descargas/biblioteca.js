import config from '../../config.js'

export default {
  name: 'biblioteca',
  alias: [],
  category: 'descargas',
  desc: 'Comando biblioteca',
  usage: 'biblioteca',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.biblioteca* disponible. Implementación en progreso.`)
  }
}
