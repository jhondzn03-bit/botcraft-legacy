import config from '../../config.js'

export default {
  name: 'sss',
  alias: [],
  category: 'stickers',
  desc: 'Comando sss',
  usage: 'sss',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.sss* disponible. Implementación en progreso.`)
  }
}
