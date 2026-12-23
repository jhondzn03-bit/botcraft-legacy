import config from '../../config.js'

export default {
  name: 'dashboard',
  alias: [],
  category: 'main',
  desc: 'Comando dashboard',
  usage: 'dashboard',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.dashboard*. Implementación en progreso.`)
  }
}
