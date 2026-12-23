import config from '../../config.js'

export default {
  name: 'afk',
  alias: [],
  category: 'fun',
  desc: 'Comando afk',
  usage: 'afk',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.afk*. Implementación en progreso.`)
  }
}
