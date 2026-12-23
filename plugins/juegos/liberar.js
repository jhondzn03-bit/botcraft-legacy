import config from '../../config.js'

export default {
  name: 'liberar',
  alias: [],
  category: 'juegos',
  desc: 'Comando liberar',
  usage: 'liberar',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.liberar* disponible. Implementación en progreso.`)
  }
}
