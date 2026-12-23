import config from '../../config.js'

export default {
  name: 'blocklist',
  alias: [],
  category: 'main',
  desc: 'Comando blocklist',
  usage: 'blocklist',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.blocklist*. Implementación en progreso.`)
  }
}
