import config from '../../config.js'

export default {
  name: 'nombreninja',
  alias: [],
  category: 'fun',
  desc: 'Comando nombreninja',
  usage: 'nombreninja',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.nombreninja*. Implementación en progreso.`)
  }
}
