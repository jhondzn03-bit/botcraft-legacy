import config from '../../config.js'

export default {
  name: 'speed',
  alias: [],
  category: 'herramientas',
  desc: 'Comando speed',
  usage: 'speed',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.speed* disponible. Implementación en progreso.`)
  }
}
