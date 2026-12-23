import config from '../../config.js'

export default {
  name: 'sw',
  alias: [],
  category: 'main',
  desc: 'Comando sw',
  usage: 'sw',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.sw* disponible. Implementación en progreso.`)
  }
}
