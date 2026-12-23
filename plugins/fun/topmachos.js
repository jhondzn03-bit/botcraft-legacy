import config from '../../config.js'

export default {
  name: 'topmachos',
  alias: [],
  category: 'fun',
  desc: 'Comando topmachos',
  usage: 'topmachos',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.topmachos* disponible. Implementación en progreso.`)
  }
}
