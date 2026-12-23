import config from '../../config.js'

export default {
  name: 'nserie',
  alias: [],
  category: 'herramientas',
  desc: 'Comando nserie',
  usage: 'nserie',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.nserie*. Implementación en progreso.`)
  }
}
