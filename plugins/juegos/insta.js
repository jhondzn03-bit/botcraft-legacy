import config from '../../config.js'

export default {
  name: 'insta',
  alias: [],
  category: 'juegos',
  desc: 'Comando insta',
  usage: 'insta',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.insta* disponible. Implementación en progreso.`)
  }
}
