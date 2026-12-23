import config from '../../config.js'

export default {
  name: 'allbirthdays',
  alias: [],
  category: 'fun',
  desc: 'Comando allbirthdays',
  usage: 'allbirthdays',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.allbirthdays* disponible. Implementación en progreso.`)
  }
}
