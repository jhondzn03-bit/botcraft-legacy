import config from '../../config.js'

export default {
  name: 'tf',
  alias: [],
  category: 'economia',
  desc: 'Comando tf',
  usage: 'tf',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.tf*. Implementación en progreso.`)
  }
}
