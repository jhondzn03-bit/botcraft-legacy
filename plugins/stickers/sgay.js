import config from '../../config.js'

export default {
  name: 'sgay',
  alias: [],
  category: 'stickers',
  desc: 'Comando sgay',
  usage: 'sgay',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.sgay* disponible. Implementación en progreso.`)
  }
}
