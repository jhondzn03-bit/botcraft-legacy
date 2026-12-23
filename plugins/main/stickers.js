import config from '../../config.js'

export default {
  name: 'stickers',
  alias: [],
  category: 'main',
  desc: 'Comando stickers',
  usage: 'stickers',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.stickers* disponible. Implementación en progreso.`)
  }
}
