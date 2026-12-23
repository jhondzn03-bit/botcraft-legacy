import config from '../../config.js'

export default {
  name: 'msg',
  alias: [],
  category: 'fun',
  desc: 'Comando msg',
  usage: 'msg',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.msg*. Implementación en progreso.`)
  }
}
