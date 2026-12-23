import config from '../../config.js'

export default {
  name: 'slot',
  alias: [],
  category: 'juegos',
  desc: 'Comando slot',
  usage: 'slot',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.slot* disponible. Implementación en progreso.`)
  }
}
