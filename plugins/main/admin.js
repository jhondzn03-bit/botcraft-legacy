import config from '../../config.js'

export default {
  name: 'admin',
  alias: [],
  category: 'main',
  desc: 'Comando admin',
  usage: 'admin',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.admin* disponible. Implementación en progreso.`)
  }
}
