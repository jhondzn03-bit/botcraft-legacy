import config from '../../config.js'

export default {
  name: 'toimg2',
  alias: [],
  category: 'stickers',
  desc: 'Comando toimg2',
  usage: 'toimg2',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.toimg2*. Implementación en progreso.`)
  }
}
