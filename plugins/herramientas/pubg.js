import config from '../../config.js'

export default {
  name: 'pubg',
  alias: [],
  category: 'herramientas',
  desc: 'Comando pubg',
  usage: 'pubg',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.pubg*. Implementación en progreso.`)
  }
}
