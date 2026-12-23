import config from '../../config.js'

export default {
  name: 'puta',
  alias: [],
  category: 'fun',
  desc: 'Comando puta',
  usage: 'puta',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.puta*. Implementación en progreso.`)
  }
}
