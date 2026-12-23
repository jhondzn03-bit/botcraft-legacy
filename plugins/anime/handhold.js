import config from '../../config.js'

export default {
  name: 'handhold',
  alias: [],
  category: 'anime',
  desc: 'Comando handhold',
  usage: 'handhold',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.handhold*. Implementación en progreso.`)
  }
}
