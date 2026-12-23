import config from '../../config.js'

export default {
  name: 'setbye',
  alias: [],
  category: 'main',
  desc: 'Comando setbye',
  usage: 'setbye',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.setbye* disponible. Implementación en progreso.`)
  }
}
