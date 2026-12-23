import config from '../../config.js'

export default {
  name: 'jump',
  alias: [],
  category: 'anime',
  desc: 'Comando jump',
  usage: 'jump',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.jump*. Implementación en progreso.`)
  }
}
