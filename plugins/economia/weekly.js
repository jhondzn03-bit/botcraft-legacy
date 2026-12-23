import config from '../../config.js'

export default {
  name: 'weekly',
  alias: [],
  category: 'economia',
  desc: 'Comando weekly',
  usage: 'weekly',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.weekly*. Implementación en progreso.`)
  }
}
