import config from '../../config.js'

export default {
  name: 'walk',
  alias: [],
  category: 'anime',
  desc: 'Comando walk',
  usage: 'walk',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.walk*. Implementación en progreso.`)
  }
}
