import config from '../../config.js'

export default {
  name: 'upgrade',
  alias: [],
  category: 'economia',
  desc: 'Comando upgrade',
  usage: 'upgrade',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.upgrade*. Implementación en progreso.`)
  }
}
