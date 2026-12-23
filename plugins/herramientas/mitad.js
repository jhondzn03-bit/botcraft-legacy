import config from '../../config.js'

export default {
  name: 'mitad',
  alias: [],
  category: 'herramientas',
  desc: 'Comando mitad',
  usage: 'mitad',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.mitad*. Implementación en progreso.`)
  }
}
