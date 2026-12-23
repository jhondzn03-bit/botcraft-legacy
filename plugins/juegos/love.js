import config from '../../config.js'

export default {
  name: 'love',
  alias: [],
  category: 'juegos',
  desc: 'Comando love',
  usage: 'love',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.love* disponible. Implementación en progreso.`)
  }
}
