import config from '../../config.js'

export default {
  name: 'earrape',
  alias: [],
  category: 'herramientas',
  desc: 'Comando earrape',
  usage: 'earrape',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.earrape*. Implementación en progreso.`)
  }
}
