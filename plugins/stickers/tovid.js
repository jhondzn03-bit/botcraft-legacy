import config from '../../config.js'

export default {
  name: 'tovid',
  alias: [],
  category: 'stickers',
  desc: 'Comando tovid',
  usage: 'tovid',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.tovid*. Implementación en progreso.`)
  }
}
