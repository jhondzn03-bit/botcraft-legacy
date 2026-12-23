import config from '../../config.js'

export default {
  name: 'addxp',
  alias: [],
  category: 'economia',
  desc: 'Comando addxp',
  usage: 'addxp',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.addxp*. Implementación en progreso.`)
  }
}
