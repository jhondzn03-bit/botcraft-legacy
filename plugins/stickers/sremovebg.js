import config from '../../config.js'

export default {
  name: 'sremovebg',
  alias: [],
  category: 'stickers',
  desc: 'Comando sremovebg',
  usage: 'sremovebg',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.sremovebg*. Implementación en progreso.`)
  }
}
