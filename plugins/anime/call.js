import config from '../../config.js'

export default {
  name: 'call',
  alias: [],
  category: 'anime',
  desc: 'Comando call',
  usage: 'call',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.call*. Implementación en progreso.`)
  }
}
