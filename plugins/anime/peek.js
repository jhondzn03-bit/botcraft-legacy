import config from '../../config.js'

export default {
  name: 'peek',
  alias: [],
  category: 'anime',
  desc: 'Comando peek',
  usage: 'peek',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.peek*. Implementación en progreso.`)
  }
}
