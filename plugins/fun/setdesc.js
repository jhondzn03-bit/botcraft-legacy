import config from '../../config.js'

export default {
  name: 'setdesc',
  alias: [],
  category: 'fun',
  desc: 'Comando setdesc',
  usage: 'setdesc',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.setdesc* disponible. Implementación en progreso.`)
  }
}
