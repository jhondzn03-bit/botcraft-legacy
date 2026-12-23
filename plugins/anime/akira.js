import config from '../../config.js'

export default {
  name: 'akira',
  alias: [],
  category: 'anime',
  desc: 'Comando akira',
  usage: 'akira',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.akira*. Implementación en progreso.`)
  }
}
