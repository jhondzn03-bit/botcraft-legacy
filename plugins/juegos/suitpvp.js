import config from '../../config.js'

export default {
  name: 'suitpvp',
  alias: [],
  category: 'juegos',
  desc: 'Comando suitpvp',
  usage: 'suitpvp',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.suitpvp*. Implementación en progreso.`)
  }
}
