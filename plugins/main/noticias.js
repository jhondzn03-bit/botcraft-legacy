import config from '../../config.js'

export default {
  name: 'noticias',
  alias: [],
  category: 'main',
  desc: 'Comando noticias',
  usage: 'noticias',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.noticias*. Implementación en progreso.`)
  }
}
