import config from '../../config.js'

export default {
  name: 'setaudwel',
  alias: [],
  category: 'main',
  desc: 'Comando setaudwel',
  usage: 'setaudwel',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.setaudwel* disponible. Implementación en progreso.`)
  }
}
