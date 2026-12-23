import config from '../../config.js'

export default {
  name: 'advnro',
  alias: [],
  category: 'juegos',
  desc: 'Comando advnro',
  usage: 'advnro',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.advnro*. Implementación en progreso.`)
  }
}
