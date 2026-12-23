import config from '../../config.js'

export default {
  name: 'stickersearch',
  alias: [],
  category: 'stickers',
  desc: 'Comando stickersearch',
  usage: 'stickersearch',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.stickersearch*. Implementación en progreso.`)
  }
}
