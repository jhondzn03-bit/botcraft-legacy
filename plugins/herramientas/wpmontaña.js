import config from '../../config.js'

export default {
  name: 'wpmontaña',
  alias: [],
  category: 'herramientas',
  desc: 'Comando wpmontaña',
  usage: 'wpmontaña',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.wpmontaña*. Implementación en progreso.`)
  }
}
