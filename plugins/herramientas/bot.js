import config from '../../config.js'

export default {
  name: 'bot',
  alias: [],
  category: 'herramientas',
  desc: 'Comando bot',
  usage: 'bot',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.bot* disponible. Implementación en progreso.`)
  }
}
