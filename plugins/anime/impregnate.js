import config from '../../config.js'

export default {
  name: 'impregnate',
  alias: [],
  category: 'anime',
  desc: 'Comando impregnate',
  usage: 'impregnate',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.impregnate*. Implementación en progreso.`)
  }
}
