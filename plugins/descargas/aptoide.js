import config from '../../config.js'

export default {
  name: 'aptoide',
  alias: [],
  category: 'descargas',
  desc: 'Comando aptoide',
  usage: 'aptoide',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.aptoide* disponible. Implementación en progreso.`)
  }
}
