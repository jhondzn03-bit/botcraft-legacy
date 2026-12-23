import config from '../../config.js'

export default {
  name: 'miku',
  alias: [],
  category: 'anime',
  desc: 'Comando miku',
  usage: 'miku',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.miku*. Implementación en progreso.`)
  }
}
