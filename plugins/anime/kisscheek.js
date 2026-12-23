import config from '../../config.js'

export default {
  name: 'kisscheek',
  alias: [],
  category: 'anime',
  desc: 'Comando kisscheek',
  usage: 'kisscheek',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.kisscheek*. Implementación en progreso.`)
  }
}
