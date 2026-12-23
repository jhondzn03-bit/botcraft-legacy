import config from '../../config.js'

export default {
  name: 'igstalk',
  alias: [],
  category: 'descargas',
  desc: 'Comando igstalk',
  usage: 'igstalk',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.igstalk*. Implementación en progreso.`)
  }
}
