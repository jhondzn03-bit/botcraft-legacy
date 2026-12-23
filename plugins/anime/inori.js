import config from '../../config.js'

export default {
  name: 'inori',
  alias: [],
  category: 'anime',
  desc: 'Comando inori',
  usage: 'inori',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.inori*. Implementación en progreso.`)
  }
}
