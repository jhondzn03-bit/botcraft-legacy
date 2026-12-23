import config from '../../config.js'

export default {
  name: 'sfimg',
  alias: [],
  category: 'herramientas',
  desc: 'Comando sfimg',
  usage: 'sfimg',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.sfimg* disponible. Implementación en progreso.`)
  }
}
