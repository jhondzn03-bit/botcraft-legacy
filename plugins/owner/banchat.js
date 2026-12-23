import config from '../../config.js'

export default {
  name: 'banchat',
  alias: [],
  category: 'owner',
  desc: 'Comando banchat',
  usage: 'banchat',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.banchat*. Implementación en progreso.`)
  }
}
