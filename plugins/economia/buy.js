import config from '../../config.js'

export default {
  name: 'buy',
  alias: [],
  category: 'economia',
  desc: 'Comando buy',
  usage: 'buy',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.buy*. Implementación en progreso.`)
  }
}
