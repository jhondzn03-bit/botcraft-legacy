import config from '../../config.js'

export default {
  name: 'sp',
  alias: [],
  category: 'stickers',
  desc: 'Comando sp',
  usage: 'sp',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.sp* disponible. Implementación en progreso.`)
  }
}
