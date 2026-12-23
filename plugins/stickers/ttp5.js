import config from '../../config.js'

export default {
  name: 'ttp5',
  alias: [],
  category: 'stickers',
  desc: 'Comando ttp5',
  usage: 'ttp5',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.ttp5*. Implementación en progreso.`)
  }
}
