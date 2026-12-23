import config from '../../config.js'

export default {
  name: 'alimentar',
  alias: [],
  category: 'juegos',
  desc: 'Comando alimentar',
  usage: 'alimentar',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.alimentar* disponible. Implementación en progreso.`)
  }
}
