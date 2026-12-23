import config from '../../config.js'

export default {
  name: 'setbirth',
  alias: [],
  category: 'fun',
  desc: 'Comando setbirth',
  usage: 'setbirth',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.setbirth* disponible. Implementación en progreso.`)
  }
}
