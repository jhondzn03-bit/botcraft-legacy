import config from '../../config.js'

export default {
  name: 'ttp3',
  alias: [],
  category: 'stickers',
  desc: 'Comando ttp3',
  usage: 'ttp3',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.ttp3*. Implementación en progreso.`)
  }
}
