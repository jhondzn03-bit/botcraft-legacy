import config from '../../config.js'

export default {
  name: 'wpvehiculo',
  alias: [],
  category: 'herramientas',
  desc: 'Comando wpvehiculo',
  usage: 'wpvehiculo',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.wpvehiculo*. Implementación en progreso.`)
  }
}
