import config from '../../config.js'

export default {
  name: 'dlaptoide',
  alias: [],
  category: 'descargas',
  desc: 'Comando dlaptoide',
  usage: 'dlaptoide',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.dlaptoide*. Implementación en progreso.`)
  }
}
