import config from '../../config.js'

export default {
  name: 'semoji',
  alias: [],
  category: 'stickers',
  desc: 'Comando semoji',
  usage: 'semoji',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.semoji*. Implementación en progreso.`)
  }
}
