import config from '../../config.js'

export default {
  name: 'logorem',
  alias: [],
  category: 'herramientas',
  desc: 'Comando logorem',
  usage: 'logorem',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.logorem*. Implementación en progreso.`)
  }
}
