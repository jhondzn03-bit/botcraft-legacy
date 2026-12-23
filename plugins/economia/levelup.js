import config from '../../config.js'

export default {
  name: 'levelup',
  alias: [],
  category: 'economia',
  desc: 'Comando levelup',
  usage: 'levelup',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.levelup*. Implementación en progreso.`)
  }
}
