import config from '../../config.js'

export default {
  name: 'phmaker',
  alias: [],
  category: 'herramientas',
  desc: 'Comando phmaker',
  usage: 'phmaker',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.phmaker*. Implementación en progreso.`)
  }
}
