import config from '../../config.js'

export default {
  name: 'sorpresa',
  alias: [],
  category: 'juegos',
  desc: 'Comando sorpresa',
  usage: 'sorpresa',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.sorpresa* disponible. Implementación en progreso.`)
  }
}
