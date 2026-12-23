import config from '../../config.js'

export default {
  name: 'heal',
  alias: [],
  category: 'economia',
  desc: 'Comando heal',
  usage: 'heal',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.heal*. Implementación en progreso.`)
  }
}
