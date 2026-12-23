import config from '../../config.js'

export default {
  name: 'interna6vs6',
  alias: [],
  category: 'juegos',
  desc: 'Comando interna6vs6',
  usage: 'interna6vs6',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.interna6vs6* disponible. Implementación en progreso.`)
  }
}
