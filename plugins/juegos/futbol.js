import config from '../../config.js'

export default {
  name: 'futbol',
  alias: [],
  category: 'juegos',
  desc: 'Comando futbol',
  usage: 'futbol',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.futbol* disponible. Implementación en progreso.`)
  }
}
