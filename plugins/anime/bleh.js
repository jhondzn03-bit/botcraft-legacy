import config from '../../config.js'

export default {
  name: 'bleh',
  alias: [],
  category: 'anime',
  desc: 'Comando bleh',
  usage: 'bleh',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.bleh*. Implementación en progreso.`)
  }
}
