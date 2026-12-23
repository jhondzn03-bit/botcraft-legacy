import config from '../../config.js'

export default {
  name: 'adventure',
  alias: [],
  category: 'economia',
  desc: 'Comando adventure',
  usage: 'adventure',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.adventure*. Implementación en progreso.`)
  }
}
