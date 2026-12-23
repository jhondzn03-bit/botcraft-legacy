import config from '../../config.js'

export default {
  name: 'nowa',
  alias: [],
  category: 'herramientas',
  desc: 'Comando nowa',
  usage: 'nowa',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.nowa*. Implementación en progreso.`)
  }
}
