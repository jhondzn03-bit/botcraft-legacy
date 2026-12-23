import config from '../../config.js'

export default {
  name: 'infinito',
  alias: [],
  category: 'juegos',
  desc: 'Comando infinito',
  usage: 'infinito',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.infinito* disponible. Implementación en progreso.`)
  }
}
