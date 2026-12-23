import config from '../../config.js'

export default {
  name: 'fat',
  alias: [],
  category: 'herramientas',
  desc: 'Comando fat',
  usage: 'fat',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.fat*. Implementación en progreso.`)
  }
}
