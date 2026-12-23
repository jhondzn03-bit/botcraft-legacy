import config from '../../config.js'

export default {
  name: 'ttp4',
  alias: [],
  category: 'stickers',
  desc: 'Comando ttp4',
  usage: 'ttp4',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.ttp4*. Implementación en progreso.`)
  }
}
