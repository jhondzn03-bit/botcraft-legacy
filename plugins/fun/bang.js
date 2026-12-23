import config from '../../config.js'

export default {
  name: 'bang',
  alias: [],
  category: 'fun',
  desc: 'Comando bang',
  usage: 'bang',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.bang* disponible. Implementación en progreso.`)
  }
}
