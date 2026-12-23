import config from '../../config.js'

export default {
  name: 'deep',
  alias: [],
  category: 'herramientas',
  desc: 'Comando deep',
  usage: 'deep',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.deep*. Implementación en progreso.`)
  }
}
