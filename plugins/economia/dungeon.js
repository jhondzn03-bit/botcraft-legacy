import config from '../../config.js'

export default {
  name: 'dungeon',
  alias: [],
  category: 'economia',
  desc: 'Comando dungeon',
  usage: 'dungeon',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.dungeon*. Implementación en progreso.`)
  }
}
