import config from '../../config.js'

export default {
  name: 'stickersus',
  alias: [],
  category: 'stickers',
  desc: 'Comando stickersus',
  usage: 'stickersus',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.stickersus*. Implementación en progreso.`)
  }
}
