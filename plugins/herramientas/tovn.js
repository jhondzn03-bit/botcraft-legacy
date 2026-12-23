import config from '../../config.js'

export default {
  name: 'tovn',
  alias: [],
  category: 'herramientas',
  desc: 'Comando tovn',
  usage: 'tovn',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.tovn*. Implementación en progreso.`)
  }
}
