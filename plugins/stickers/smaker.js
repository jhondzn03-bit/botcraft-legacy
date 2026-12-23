import config from '../../config.js'

export default {
  name: 'smaker',
  alias: [],
  category: 'stickers',
  desc: 'Comando smaker',
  usage: 'smaker',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.smaker*. Implementación en progreso.`)
  }
}
