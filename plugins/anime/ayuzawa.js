import config from '../../config.js'

export default {
  name: 'ayuzawa',
  alias: [],
  category: 'anime',
  desc: 'Comando ayuzawa',
  usage: 'ayuzawa',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.ayuzawa*. Implementación en progreso.`)
  }
}
