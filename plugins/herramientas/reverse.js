import config from '../../config.js'

export default {
  name: 'reverse',
  alias: [],
  category: 'herramientas',
  desc: 'Comando reverse',
  usage: 'reverse',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.reverse*. Implementación en progreso.`)
  }
}
