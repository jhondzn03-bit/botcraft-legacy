import config from '../../config.js'

export default {
  name: 'bal',
  alias: [],
  category: 'economia',
  desc: 'Comando bal',
  usage: 'bal',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.bal*. Implementación en progreso.`)
  }
}
