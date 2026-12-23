import config from '../../config.js'

export default {
  name: 'setautor',
  alias: [],
  category: 'herramientas',
  desc: 'Comando setautor',
  usage: 'setautor',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.setautor*. Implementación en progreso.`)
  }
}
