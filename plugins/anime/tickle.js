import config from '../../config.js'

export default {
  name: 'tickle',
  alias: [],
  category: 'anime',
  desc: 'Comando tickle',
  usage: 'tickle',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.tickle*. Implementación en progreso.`)
  }
}
