import config from '../../config.js'

export default {
  name: 'trip',
  alias: [],
  category: 'anime',
  desc: 'Comando trip',
  usage: 'trip',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.trip*. Implementación en progreso.`)
  }
}
