import config from '../../config.js'

export default {
  name: 'scrim',
  alias: [],
  category: 'juegos',
  desc: 'Comando scrim',
  usage: 'scrim',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.scrim* disponible. Implementación en progreso.`)
  }
}
