import config from '../../config.js'

export default {
  name: 'pdf',
  alias: [],
  category: 'herramientas',
  desc: 'Comando pdf',
  usage: 'pdf',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.pdf* disponible. Implementación en progreso.`)
  }
}
