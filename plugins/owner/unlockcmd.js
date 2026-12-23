import config from '../../config.js'

export default {
  name: 'unlockcmd',
  alias: [],
  category: 'owner',
  desc: 'Comando unlockcmd',
  usage: 'unlockcmd',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.unlockcmd*. Implementación en progreso.`)
  }
}
