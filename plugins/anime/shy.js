import config from '../../config.js'

export default {
  name: 'shy',
  alias: [],
  category: 'anime',
  desc: 'Comando shy',
  usage: 'shy',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.shy*. Implementación en progreso.`)
  }
}
