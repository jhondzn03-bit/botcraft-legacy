import config from '../../config.js'

export default {
  name: 'sdesc',
  alias: [],
  category: 'group',
  desc: 'Comando sdesc',
  usage: 'sdesc',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.sdesc*. Implementación en progreso.`)
  }
}
