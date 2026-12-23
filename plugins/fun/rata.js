import config from '../../config.js'

export default {
  name: 'rata',
  alias: [],
  category: 'fun',
  desc: 'Comando rata',
  usage: 'rata',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.rata*. Implementación en progreso.`)
  }
}
