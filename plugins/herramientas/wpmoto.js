import config from '../../config.js'

export default {
  name: 'wpmoto',
  alias: [],
  category: 'herramientas',
  desc: 'Comando wpmoto',
  usage: 'wpmoto',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.wpmoto*. Implementación en progreso.`)
  }
}
