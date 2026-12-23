import config from '../../config.js'

export default {
  name: 'difuminar',
  alias: [],
  category: 'herramientas',
  desc: 'Comando difuminar',
  usage: 'difuminar',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.difuminar*. Implementación en progreso.`)
  }
}
