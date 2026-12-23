import config from '../../config.js'

export default {
  name: 'fraseromantica',
  alias: [],
  category: 'fun',
  desc: 'Comando fraseromantica',
  usage: 'fraseromantica',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.fraseromantica*. Implementación en progreso.`)
  }
}
