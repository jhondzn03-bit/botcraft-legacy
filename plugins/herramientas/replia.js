import config from '../../config.js'

export default {
  name: 'replia',
  alias: [],
  category: 'herramientas',
  desc: 'Comando replia',
  usage: 'replia',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.replia* disponible. Implementación en progreso.`)
  }
}
