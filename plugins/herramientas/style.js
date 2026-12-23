import config from '../../config.js'

export default {
  name: 'style',
  alias: [],
  category: 'herramientas',
  desc: 'Comando style',
  usage: 'style',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.style*. Implementación en progreso.`)
  }
}
