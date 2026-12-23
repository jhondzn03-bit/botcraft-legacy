import config from '../../config.js'

export default {
  name: 'heat',
  alias: [],
  category: 'anime',
  desc: 'Comando heat',
  usage: 'heat',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.heat*. Implementación en progreso.`)
  }
}
