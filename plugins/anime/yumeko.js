import config from '../../config.js'

export default {
  name: 'yumeko',
  alias: [],
  category: 'anime',
  desc: 'Comando yumeko',
  usage: 'yumeko',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.yumeko*. Implementación en progreso.`)
  }
}
