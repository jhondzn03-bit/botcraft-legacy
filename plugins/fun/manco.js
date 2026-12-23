import config from '../../config.js'

export default {
  name: 'manco',
  alias: [],
  category: 'fun',
  desc: 'Comando manco',
  usage: 'manco',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.manco*. Implementación en progreso.`)
  }
}
