import config from '../../config.js'

export default {
  name: 'character',
  alias: [],
  category: 'herramientas',
  desc: 'Comando character',
  usage: 'character',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.character*. Implementación en progreso.`)
  }
}
