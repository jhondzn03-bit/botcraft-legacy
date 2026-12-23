import config from '../../config.js'

export default {
  name: 'searchsticker',
  alias: [],
  category: 'stickers',
  desc: 'Comando searchsticker',
  usage: 'searchsticker',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.searchsticker*. Implementación en progreso.`)
  }
}
