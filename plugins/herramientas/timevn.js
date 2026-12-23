import config from '../../config.js'

export default {
  name: 'timevn',
  alias: [],
  category: 'herramientas',
  desc: 'Comando timevn',
  usage: 'timevn',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.timevn*. Implementación en progreso.`)
  }
}
