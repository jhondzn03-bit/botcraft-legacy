import config from '../../config.js'

export default {
  name: 'animg',
  alias: [],
  category: 'herramientas',
  desc: 'Comando animg',
  usage: 'animg',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.animg* disponible. Implementación en progreso.`)
  }
}
