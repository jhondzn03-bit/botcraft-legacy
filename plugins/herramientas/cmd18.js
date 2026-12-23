import config from '../../config.js'

export default {
  name: 'cmd18',
  alias: [],
  category: 'herramientas',
  desc: 'Comando cmd18',
  usage: 'cmd18',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.cmd18* disponible. Implementación en progreso.`)
  }
}
