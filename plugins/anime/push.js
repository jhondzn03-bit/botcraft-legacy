import config from '../../config.js'

export default {
  name: 'push',
  alias: [],
  category: 'anime',
  desc: 'Comando push',
  usage: 'push',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.push*. Implementación en progreso.`)
  }
}
