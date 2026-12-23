import config from '../../config.js'

export default {
  name: 'transfer',
  alias: [],
  category: 'economia',
  desc: 'Comando transfer',
  usage: 'transfer',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.transfer*. Implementación en progreso.`)
  }
}
