import config from '../../config.js'

export default {
  name: 'shizuka',
  alias: [],
  category: 'anime',
  desc: 'Comando shizuka',
  usage: 'shizuka',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.shizuka*. Implementación en progreso.`)
  }
}
