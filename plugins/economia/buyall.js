import config from '../../config.js'

export default {
  name: 'buyall',
  alias: [],
  category: 'economia',
  desc: 'Comando buyall',
  usage: 'buyall',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.buyall*. Implementación en progreso.`)
  }
}
