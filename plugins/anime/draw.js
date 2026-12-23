import config from '../../config.js'

export default {
  name: 'draw',
  alias: [],
  category: 'anime',
  desc: 'Comando draw',
  usage: 'draw',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.draw*. Implementación en progreso.`)
  }
}
