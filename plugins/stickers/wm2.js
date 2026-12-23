import config from '../../config.js'

export default {
  name: 'wm2',
  alias: [],
  category: 'stickers',
  desc: 'Comando wm2',
  usage: 'wm2',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.wm2*. Implementación en progreso.`)
  }
}
