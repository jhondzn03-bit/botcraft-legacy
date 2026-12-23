import config from '../../config.js'

export default {
  name: 'scream',
  alias: [],
  category: 'anime',
  desc: 'Comando scream',
  usage: 'scream',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.scream*. Implementación en progreso.`)
  }
}
