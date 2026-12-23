import config from '../../config.js'

export default {
  name: 'tiktok2',
  alias: [],
  category: 'descargas',
  desc: 'Comando tiktok2',
  usage: 'tiktok2',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.tiktok2* disponible. Implementación en progreso.`)
  }
}
