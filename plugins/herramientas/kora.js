import config from '../../config.js'

export default {
  name: 'kora',
  alias: [],
  category: 'herramientas',
  desc: 'Comando kora',
  usage: 'kora',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.kora* disponible. Implementación en progreso.`)
  }
}
