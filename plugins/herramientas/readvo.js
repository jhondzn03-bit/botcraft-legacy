import config from '../../config.js'

export default {
  name: 'readvo',
  alias: [],
  category: 'herramientas',
  desc: 'Comando readvo',
  usage: 'readvo',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.readvo*. Implementación en progreso.`)
  }
}
