import config from '../../config.js'

export default {
  name: 'explorar',
  alias: [],
  category: 'juegos',
  desc: 'Comando explorar',
  usage: 'explorar',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.explorar* disponible. Implementación en progreso.`)
  }
}
