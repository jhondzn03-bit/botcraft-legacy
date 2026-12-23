import config from '../../config.js'

export default {
  name: 'toptransexuales',
  alias: [],
  category: 'fun',
  desc: 'Comando toptransexuales',
  usage: 'toptransexuales',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.toptransexuales* disponible. Implementación en progreso.`)
  }
}
