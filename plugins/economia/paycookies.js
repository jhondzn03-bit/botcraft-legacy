import config from '../../config.js'

export default {
  name: 'paycookies',
  alias: [],
  category: 'economia',
  desc: 'Comando paycookies',
  usage: 'paycookies',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.paycookies*. Implementación en progreso.`)
  }
}
