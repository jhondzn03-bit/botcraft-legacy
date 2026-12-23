import config from '../../config.js'

export default {
  name: 'cringe',
  alias: [],
  category: 'anime',
  desc: 'Comando cringe',
  usage: 'cringe',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.cringe*. Implementación en progreso.`)
  }
}
