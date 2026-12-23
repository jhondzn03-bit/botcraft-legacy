import config from '../../config.js'

export default {
  name: 'ly',
  alias: [],
  category: 'herramientas',
  desc: 'Comando ly',
  usage: 'ly',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.ly* disponible. Implementación en progreso.`)
  }
}
