import config from '../../config.js'

export default {
  name: 'addcookies',
  alias: [],
  category: 'economia',
  desc: 'Comando addcookies',
  usage: 'addcookies',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.addcookies*. Implementación en progreso.`)
  }
}
