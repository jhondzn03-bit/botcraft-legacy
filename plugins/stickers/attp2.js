import config from '../../config.js'

export default {
  name: 'attp2',
  alias: [],
  category: 'stickers',
  desc: 'Comando attp2',
  usage: 'attp2',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.attp2*. Implementación en progreso.`)
  }
}
