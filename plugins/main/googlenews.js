import config from '../../config.js'

export default {
  name: 'googlenews',
  alias: [],
  category: 'main',
  desc: 'Comando googlenews',
  usage: 'googlenews',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.googlenews*. Implementación en progreso.`)
  }
}
