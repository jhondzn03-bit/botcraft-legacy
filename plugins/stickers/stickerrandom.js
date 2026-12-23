import config from '../../config.js'

export default {
  name: 'stickerrandom',
  alias: [],
  category: 'stickers',
  desc: 'Comando stickerrandom',
  usage: 'stickerrandom',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.stickerrandom*. Implementación en progreso.`)
  }
}
