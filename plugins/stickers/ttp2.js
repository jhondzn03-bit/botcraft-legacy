import config from '../../config.js'

export default {
  name: 'ttp2',
  alias: [],
  category: 'stickers',
  desc: 'Comando ttp2',
  usage: 'ttp2',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.ttp2*. Implementación en progreso.`)
  }
}
