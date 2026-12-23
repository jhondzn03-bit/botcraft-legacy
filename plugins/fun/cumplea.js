import config from '../../config.js'

export default {
  name: 'cumplea',
  alias: [],
  category: 'fun',
  desc: 'Comando cumplea',
  usage: 'cumplea',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.cumplea* disponible. Implementación en progreso.`)
  }
}
