import config from '../../config.js'

export default {
  name: 'dramatic',
  alias: [],
  category: 'anime',
  desc: 'Comando dramatic',
  usage: 'dramatic',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.dramatic*. Implementación en progreso.`)
  }
}
