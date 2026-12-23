import config from '../../config.js'

export default {
  name: 'bomba',
  alias: [],
  category: 'juegos',
  desc: 'Comando bomba',
  usage: 'bomba',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.bomba* disponible. Implementación en progreso.`)
  }
}
