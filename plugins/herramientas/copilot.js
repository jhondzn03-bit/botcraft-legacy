import config from '../../config.js'

export default {
  name: 'copilot',
  alias: [],
  category: 'herramientas',
  desc: 'Comando copilot',
  usage: 'copilot',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.copilot* disponible. Implementación en progreso.`)
  }
}
