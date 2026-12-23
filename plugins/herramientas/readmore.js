import config from '../../config.js'

export default {
  name: 'readmore',
  alias: [],
  category: 'herramientas',
  desc: 'Comando readmore',
  usage: 'readmore',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.readmore*. Implementación en progreso.`)
  }
}
