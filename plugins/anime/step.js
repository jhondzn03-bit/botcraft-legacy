import config from '../../config.js'

export default {
  name: 'step',
  alias: [],
  category: 'anime',
  desc: 'Comando step',
  usage: 'step',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.step*. Implementación en progreso.`)
  }
}
