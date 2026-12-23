import config from '../../config.js'

export default {
  name: 'txt2',
  alias: [],
  category: 'fun',
  desc: 'Comando txt2',
  usage: 'txt2',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.txt2*. Implementación en progreso.`)
  }
}
