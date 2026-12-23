import config from '../../config.js'

export default {
  name: 'creategroup',
  alias: [],
  category: 'owner',
  desc: 'Comando creategroup',
  usage: 'creategroup',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.creategroup*. Implementación en progreso.`)
  }
}
