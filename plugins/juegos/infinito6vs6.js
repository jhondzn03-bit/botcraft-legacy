import config from '../../config.js'

export default {
  name: 'infinito6vs6',
  alias: [],
  category: 'juegos',
  desc: 'Comando infinito6vs6',
  usage: 'infinito6vs6',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.infinito6vs6* disponible. Implementación en progreso.`)
  }
}
