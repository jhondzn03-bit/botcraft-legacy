import config from '../../config.js'

export default {
  name: 'planeta',
  alias: [],
  category: 'herramientas',
  desc: 'Comando planeta',
  usage: 'planeta',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.planeta*. Implementación en progreso.`)
  }
}
