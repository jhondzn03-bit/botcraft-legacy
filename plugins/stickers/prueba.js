import config from '../../config.js'

export default {
  name: 'prueba',
  alias: [],
  category: 'stickers',
  desc: 'Comando prueba',
  usage: 'prueba',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.prueba* disponible. Implementación en progreso.`)
  }
}
