import config from '../../config.js'

export default {
  name: 'inventory',
  alias: [],
  category: 'economia',
  desc: 'Comando inventory',
  usage: 'inventory',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.inventory*. Implementación en progreso.`)
  }
}
