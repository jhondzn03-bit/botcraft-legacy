import config from '../../config.js'

export default {
  name: 'scsearch',
  alias: [],
  category: 'herramientas',
  desc: 'Comando scsearch',
  usage: 'scsearch',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.scsearch* disponible. Implementación en progreso.`)
  }
}
