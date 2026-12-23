import config from '../../config.js'

export default {
  name: 'stupid',
  alias: [],
  category: 'herramientas',
  desc: 'Comando stupid',
  usage: 'stupid',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.stupid*. Implementación en progreso.`)
  }
}
