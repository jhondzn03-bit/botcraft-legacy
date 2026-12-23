import config from '../../config.js'

export default {
  name: 'script',
  alias: [],
  category: 'main',
  desc: 'Comando script',
  usage: 'script',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.script*. Implementación en progreso.`)
  }
}
