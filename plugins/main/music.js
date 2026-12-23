import config from '../../config.js'

export default {
  name: 'music',
  alias: [],
  category: 'main',
  desc: 'Comando music',
  usage: 'music',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.music* disponible. Implementación en progreso.`)
  }
}
