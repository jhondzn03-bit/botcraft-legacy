import config from '../../config.js'

export default {
  name: 'setfav',
  alias: [],
  category: 'fun',
  desc: 'Comando setfav',
  usage: 'setfav',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.setfav* disponible. Implementación en progreso.`)
  }
}
