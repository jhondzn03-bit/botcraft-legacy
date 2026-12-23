import config from '../../config.js'

export default {
  name: 'difuminar2',
  alias: [],
  category: 'herramientas',
  desc: 'Comando difuminar2',
  usage: 'difuminar2',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.difuminar2*. Implementación en progreso.`)
  }
}
