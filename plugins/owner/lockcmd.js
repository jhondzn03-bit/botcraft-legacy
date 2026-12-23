import config from '../../config.js'

export default {
  name: 'lockcmd',
  alias: [],
  category: 'owner',
  desc: 'Comando lockcmd',
  usage: 'lockcmd',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.lockcmd*. Implementación en progreso.`)
  }
}
