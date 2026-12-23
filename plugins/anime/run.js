import config from '../../config.js'

export default {
  name: 'run',
  alias: [],
  category: 'anime',
  desc: 'Comando run',
  usage: 'run',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.run*. Implementación en progreso.`)
  }
}
