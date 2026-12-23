import config from '../../config.js'

export default {
  name: 'kaguya',
  alias: [],
  category: 'anime',
  desc: 'Comando kaguya',
  usage: 'kaguya',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.kaguya*. Implementación en progreso.`)
  }
}
