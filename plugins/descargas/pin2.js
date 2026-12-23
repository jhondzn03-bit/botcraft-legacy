import config from '../../config.js'

export default {
  name: 'pin2',
  alias: [],
  category: 'descargas',
  desc: 'Comando pin2',
  usage: 'pin2',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.pin2*. Implementación en progreso.`)
  }
}
