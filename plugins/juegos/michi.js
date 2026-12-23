import config from '../../config.js'

export default {
  name: 'michi',
  alias: [],
  category: 'juegos',
  desc: 'Comando michi',
  usage: 'michi',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.michi* disponible. Implementación en progreso.`)
  }
}
