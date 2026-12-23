import config from '../../config.js'

export default {
  name: 'libro',
  alias: [],
  category: 'descargas',
  desc: 'Comando libro',
  usage: 'libro',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.libro* disponible. Implementación en progreso.`)
  }
}
