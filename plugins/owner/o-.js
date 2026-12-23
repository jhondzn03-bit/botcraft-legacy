import config from '../../config.js'

export default {
  name: 'o-',
  alias: [],
  category: 'owner',
  desc: 'Comando o-',
  usage: 'o-',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.o-*. Implementación en progreso.`)
  }
}
