import config from '../../config.js'

export default {
  name: 'topparejas',
  alias: [],
  category: 'fun',
  desc: 'Comando topparejas',
  usage: 'topparejas',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.topparejas* disponible. Implementación en progreso.`)
  }
}
