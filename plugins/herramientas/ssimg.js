import config from '../../config.js'

export default {
  name: 'ssimg',
  alias: [],
  category: 'herramientas',
  desc: 'Comando ssimg',
  usage: 'ssimg',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.ssimg* disponible. Implementación en progreso.`)
  }
}
