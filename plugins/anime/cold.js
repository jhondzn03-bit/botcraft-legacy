import config from '../../config.js'

export default {
  name: 'cold',
  alias: [],
  category: 'anime',
  desc: 'Comando cold',
  usage: 'cold',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.cold*. Implementación en progreso.`)
  }
}
