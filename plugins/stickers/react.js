import config from '../../config.js'

export default {
  name: 'react',
  alias: [],
  category: 'stickers',
  desc: 'Comando react',
  usage: 'react',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.react*. Implementación en progreso.`)
  }
}
