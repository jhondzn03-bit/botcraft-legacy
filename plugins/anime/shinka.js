import config from '../../config.js'

export default {
  name: 'shinka',
  alias: [],
  category: 'anime',
  desc: 'Comando shinka',
  usage: 'shinka',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.shinka*. Implementación en progreso.`)
  }
}
