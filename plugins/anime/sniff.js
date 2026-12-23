import config from '../../config.js'

export default {
  name: 'sniff',
  alias: [],
  category: 'anime',
  desc: 'Comando sniff',
  usage: 'sniff',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.sniff*. Implementación en progreso.`)
  }
}
