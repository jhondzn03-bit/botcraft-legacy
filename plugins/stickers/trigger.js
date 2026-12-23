import config from '../../config.js'

export default {
  name: 'trigger',
  alias: [],
  category: 'stickers',
  desc: 'Comando trigger',
  usage: 'trigger',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.trigger*. Implementación en progreso.`)
  }
}
