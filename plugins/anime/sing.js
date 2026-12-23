import config from '../../config.js'

export default {
  name: 'sing',
  alias: [],
  category: 'anime',
  desc: 'Comando sing',
  usage: 'sing',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.sing*. Implementación en progreso.`)
  }
}
