import config from '../../config.js'

export default {
  name: 'gaming',
  alias: [],
  category: 'anime',
  desc: 'Comando gaming',
  usage: 'gaming',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.gaming*. Implementación en progreso.`)
  }
}
