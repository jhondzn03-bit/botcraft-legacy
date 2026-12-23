import config from '../../config.js'

export default {
  name: 'leerqr',
  alias: [],
  category: 'herramientas',
  desc: 'Comando leerqr',
  usage: 'leerqr',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.leerqr* disponible. Implementación en progreso.`)
  }
}
