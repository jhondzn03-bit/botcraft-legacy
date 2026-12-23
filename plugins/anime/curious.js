import config from '../../config.js'

export default {
  name: 'curious',
  alias: [],
  category: 'anime',
  desc: 'Comando curious',
  usage: 'curious',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.curious*. Implementación en progreso.`)
  }
}
