import config from '../../config.js'

export default {
  name: 'feed',
  alias: [],
  category: 'economia',
  desc: 'Comando feed',
  usage: 'feed',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.feed*. Implementación en progreso.`)
  }
}
