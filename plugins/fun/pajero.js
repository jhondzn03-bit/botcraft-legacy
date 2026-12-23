import config from '../../config.js'

export default {
  name: 'pajero',
  alias: [],
  category: 'fun',
  desc: 'Comando pajero',
  usage: 'pajero',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.pajero*. Implementación en progreso.`)
  }
}
