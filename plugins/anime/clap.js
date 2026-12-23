import config from '../../config.js'

export default {
  name: 'clap',
  alias: [],
  category: 'anime',
  desc: 'Comando clap',
  usage: 'clap',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.clap*. Implementación en progreso.`)
  }
}
