import config from '../../config.js'

export default {
  name: 'craft',
  alias: [],
  category: 'economia',
  desc: 'Comando craft',
  usage: 'craft',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.craft*. Implementación en progreso.`)
  }
}
