import config from '../../config.js'

export default {
  name: 'wpgaming',
  alias: [],
  category: 'herramientas',
  desc: 'Comando wpgaming',
  usage: 'wpgaming',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.wpgaming*. Implementación en progreso.`)
  }
}
