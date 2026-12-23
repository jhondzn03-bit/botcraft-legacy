import config from '../../config.js'

export default {
  name: 'smongus',
  alias: [],
  category: 'stickers',
  desc: 'Comando smongus',
  usage: 'smongus',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.smongus*. Implementación en progreso.`)
  }
}
