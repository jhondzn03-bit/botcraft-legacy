import config from '../../config.js'

export default {
  name: 'pixel',
  alias: [],
  category: 'herramientas',
  desc: 'Comando pixel',
  usage: 'pixel',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.pixel*. Implementación en progreso.`)
  }
}
