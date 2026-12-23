import config from '../../config.js'

export default {
  name: 'txt',
  alias: [],
  category: 'fun',
  desc: 'Comando txt',
  usage: 'txt',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.txt*. Implementación en progreso.`)
  }
}
