import config from '../../config.js'

export default {
  name: 'iss',
  alias: [],
  category: 'herramientas',
  desc: 'Comando iss',
  usage: 'iss',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.iss*. Implementación en progreso.`)
  }
}
