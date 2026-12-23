import config from '../../config.js'

export default {
  name: 'technology',
  alias: [],
  category: 'herramientas',
  desc: 'Comando technology',
  usage: 'technology',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.technology*. Implementación en progreso.`)
  }
}
