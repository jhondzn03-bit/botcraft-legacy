import config from '../../config.js'

export default {
  name: 'facebook',
  alias: [],
  category: 'descargas',
  desc: 'Comando facebook',
  usage: 'facebook',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.facebook* disponible. Implementación en progreso.`)
  }
}
