import config from '../../config.js'

export default {
  name: 'girl',
  alias: [],
  category: 'herramientas',
  desc: 'Comando girl',
  usage: 'girl',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.girl*. Implementación en progreso.`)
  }
}
