import config from '../../config.js'

export default {
  name: 'getaud',
  alias: [],
  category: 'descargas',
  desc: 'Comando getaud',
  usage: 'getaud',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.getaud*. Implementación en progreso.`)
  }
}
