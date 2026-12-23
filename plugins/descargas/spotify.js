import config from '../../config.js'

export default {
  name: 'spotify',
  alias: [],
  category: 'descargas',
  desc: 'Comando spotify',
  usage: 'spotify',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.spotify* disponible. Implementación en progreso.`)
  }
}
