import config from '../../config.js'

export default {
  name: 'smoke',
  alias: [],
  category: 'anime',
  desc: 'Comando smoke',
  usage: 'smoke',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.smoke*. Implementación en progreso.`)
  }
}
