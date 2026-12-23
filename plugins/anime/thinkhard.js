import config from '../../config.js'

export default {
  name: 'thinkhard',
  alias: [],
  category: 'anime',
  desc: 'Comando thinkhard',
  usage: 'thinkhard',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.thinkhard*. Implementación en progreso.`)
  }
}
