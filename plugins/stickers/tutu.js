import config from '../../config.js'

export default {
  name: 'tutu',
  alias: [],
  category: 'stickers',
  desc: 'Comando tutu',
  usage: 'tutu',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.tutu* disponible. Implementación en progreso.`)
  }
}
