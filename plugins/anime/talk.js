import config from '../../config.js'

export default {
  name: 'talk',
  alias: [],
  category: 'anime',
  desc: 'Comando talk',
  usage: 'talk',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.talk*. Implementación en progreso.`)
  }
}
