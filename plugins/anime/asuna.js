import config from '../../config.js'

export default {
  name: 'asuna',
  alias: [],
  category: 'anime',
  desc: 'Comando asuna',
  usage: 'asuna',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.asuna*. Implementación en progreso.`)
  }
}
