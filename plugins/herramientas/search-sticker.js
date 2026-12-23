import config from '../../config.js'

export default {
  name: 'search-sticker',
  alias: [],
  category: 'herramientas',
  desc: 'Comando search-sticker',
  usage: 'search-sticker',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.search-sticker* disponible. Implementación en progreso.`)
  }
}
