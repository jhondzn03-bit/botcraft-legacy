import config from '../../config.js'

export default {
  name: 'pout',
  alias: [],
  category: 'anime',
  desc: 'Comando pout',
  usage: 'pout',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.pout*. Implementación en progreso.`)
  }
}
