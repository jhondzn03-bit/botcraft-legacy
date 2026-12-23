import config from '../../config.js'

export default {
  name: 'gacha',
  alias: [],
  category: 'economia',
  desc: 'Comando gacha',
  usage: 'gacha',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.gacha*. Implementación en progreso.`)
  }
}
