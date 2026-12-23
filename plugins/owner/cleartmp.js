import config from '../../config.js'

export default {
  name: 'cleartmp',
  alias: [],
  category: 'owner',
  desc: 'Comando cleartmp',
  usage: 'cleartmp',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.cleartmp*. Implementación en progreso.`)
  }
}
