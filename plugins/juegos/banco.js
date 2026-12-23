import config from '../../config.js'

export default {
  name: 'banco',
  alias: [],
  category: 'juegos',
  desc: 'Comando banco',
  usage: 'banco',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.banco* disponible. Implementación en progreso.`)
  }
}
