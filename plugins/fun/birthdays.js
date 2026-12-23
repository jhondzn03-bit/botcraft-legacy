import config from '../../config.js'

export default {
  name: 'birthdays',
  alias: [],
  category: 'fun',
  desc: 'Comando birthdays',
  usage: 'birthdays',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.birthdays* disponible. Implementación en progreso.`)
  }
}
