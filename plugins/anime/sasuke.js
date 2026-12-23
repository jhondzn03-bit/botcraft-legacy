import config from '../../config.js'

export default {
  name: 'sasuke',
  alias: [],
  category: 'anime',
  desc: 'Comando sasuke',
  usage: 'sasuke',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.sasuke*. Implementación en progreso.`)
  }
}
