import config from '../../config.js'

export default {
  name: 'st',
  alias: [],
  category: 'stickers',
  desc: 'Comando st',
  usage: 'st',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.st* disponible. Implementación en progreso.`)
  }
}
