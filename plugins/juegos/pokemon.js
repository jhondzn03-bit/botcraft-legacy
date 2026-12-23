import config from '../../config.js'

export default {
  name: 'pokemon',
  alias: [],
  category: 'juegos',
  desc: 'Comando pokemon',
  usage: 'pokemon',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.pokemon* disponible. Implementación en progreso.`)
  }
}
