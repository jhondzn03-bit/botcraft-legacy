import config from '../../config.js'

export default {
  name: 'slow',
  alias: [],
  category: 'herramientas',
  desc: 'Comando slow',
  usage: 'slow',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.slow* disponible. Implementación en progreso.`)
  }
}
