import config from '../../config.js'

export default {
  name: 'ttp',
  alias: [],
  category: 'stickers',
  desc: 'Comando ttp',
  usage: 'ttp',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.ttp*. Implementación en progreso.`)
  }
}
