import config from '../../config.js'

export default {
  name: 'yuki',
  alias: [],
  category: 'anime',
  desc: 'Comando yuki',
  usage: 'yuki',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.yuki*. Implementación en progreso.`)
  }
}
