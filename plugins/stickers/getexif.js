import config from '../../config.js'

export default {
  name: 'getexif',
  alias: [],
  category: 'stickers',
  desc: 'Comando getexif',
  usage: 'getexif',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.getexif*. Implementación en progreso.`)
  }
}
