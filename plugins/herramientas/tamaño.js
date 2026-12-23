import config from '../../config.js'

export default {
  name: 'tamaño',
  alias: [],
  category: 'herramientas',
  desc: 'Comando tamaño',
  usage: 'tamaño',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.tamaño*. Implementación en progreso.`)
  }
}
