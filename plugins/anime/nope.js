import config from '../../config.js'

export default {
  name: 'nope',
  alias: [],
  category: 'anime',
  desc: 'Comando nope',
  usage: 'nope',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.nope*. Implementación en progreso.`)
  }
}
