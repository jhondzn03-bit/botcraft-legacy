import config from '../../config.js'

export default {
  name: 'comfort',
  alias: [],
  category: 'anime',
  desc: 'Comando comfort',
  usage: 'comfort',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.comfort*. Implementación en progreso.`)
  }
}
