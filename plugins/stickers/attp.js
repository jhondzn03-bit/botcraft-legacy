import config from '../../config.js'

export default {
  name: 'attp',
  alias: [],
  category: 'stickers',
  desc: 'Comando attp',
  usage: 'attp',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.attp*. Implementación en progreso.`)
  }
}
