import config from '../../config.js'

export default {
  name: 'wpluna',
  alias: [],
  category: 'herramientas',
  desc: 'Comando wpluna',
  usage: 'wpluna',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.wpluna*. Implementación en progreso.`)
  }
}
