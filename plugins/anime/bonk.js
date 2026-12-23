import config from '../../config.js'

export default {
  name: 'bonk',
  alias: [],
  category: 'anime',
  desc: 'Comando bonk',
  usage: 'bonk',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.bonk*. Implementación en progreso.`)
  }
}
