import config from '../../config.js'

export default {
  name: 'bath',
  alias: [],
  category: 'anime',
  desc: 'Comando bath',
  usage: 'bath',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.bath*. Implementación en progreso.`)
  }
}
