import config from '../../config.js'

export default {
  name: 'simi',
  alias: [],
  category: 'fun',
  desc: 'Comando simi',
  usage: 'simi',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.simi*. Implementación en progreso.`)
  }
}
