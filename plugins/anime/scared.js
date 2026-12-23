import config from '../../config.js'

export default {
  name: 'scared',
  alias: [],
  category: 'anime',
  desc: 'Comando scared',
  usage: 'scared',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.scared*. Implementación en progreso.`)
  }
}
