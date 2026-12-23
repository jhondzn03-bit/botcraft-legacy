import config from '../../config.js'

export default {
  name: 'repair',
  alias: [],
  category: 'economia',
  desc: 'Comando repair',
  usage: 'repair',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.repair*. Implementación en progreso.`)
  }
}
