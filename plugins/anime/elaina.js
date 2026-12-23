import config from '../../config.js'

export default {
  name: 'elaina',
  alias: [],
  category: 'anime',
  desc: 'Comando elaina',
  usage: 'elaina',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.elaina*. Implementación en progreso.`)
  }
}
