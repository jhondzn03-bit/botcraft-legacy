import config from '../../config.js'

export default {
  name: 'yotsuba',
  alias: [],
  category: 'anime',
  desc: 'Comando yotsuba',
  usage: 'yotsuba',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.yotsuba*. Implementación en progreso.`)
  }
}
