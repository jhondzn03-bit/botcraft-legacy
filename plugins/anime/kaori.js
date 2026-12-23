import config from '../../config.js'

export default {
  name: 'kaori',
  alias: [],
  category: 'anime',
  desc: 'Comando kaori',
  usage: 'kaori',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.kaori*. Implementación en progreso.`)
  }
}
