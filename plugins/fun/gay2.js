import config from '../../config.js'

export default {
  name: 'gay2',
  alias: [],
  category: 'fun',
  desc: 'Comando gay2',
  usage: 'gay2',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.gay2*. Implementación en progreso.`)
  }
}
