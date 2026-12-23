import config from '../../config.js'

export default {
  name: 'smug',
  alias: [],
  category: 'anime',
  desc: 'Comando smug',
  usage: 'smug',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.smug*. Implementación en progreso.`)
  }
}
