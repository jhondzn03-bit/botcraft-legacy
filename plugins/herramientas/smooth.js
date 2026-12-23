import config from '../../config.js'

export default {
  name: 'smooth',
  alias: [],
  category: 'herramientas',
  desc: 'Comando smooth',
  usage: 'smooth',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.smooth*. Implementación en progreso.`)
  }
}
