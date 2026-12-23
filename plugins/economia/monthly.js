import config from '../../config.js'

export default {
  name: 'monthly',
  alias: [],
  category: 'economia',
  desc: 'Comando monthly',
  usage: 'monthly',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.monthly*. Implementación en progreso.`)
  }
}
