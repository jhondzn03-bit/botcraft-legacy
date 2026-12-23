import config from '../../config.js'

export default {
  name: 'toplindos',
  alias: [],
  category: 'fun',
  desc: 'Comando toplindos',
  usage: 'toplindos',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.toplindos* disponible. Implementación en progreso.`)
  }
}
