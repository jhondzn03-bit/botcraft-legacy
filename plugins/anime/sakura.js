import config from '../../config.js'

export default {
  name: 'sakura',
  alias: [],
  category: 'anime',
  desc: 'Comando sakura',
  usage: 'sakura',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.sakura*. Implementación en progreso.`)
  }
}
