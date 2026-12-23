import config from '../../config.js'

export default {
  name: 'pajera',
  alias: [],
  category: 'fun',
  desc: 'Comando pajera',
  usage: 'pajera',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.pajera*. Implementación en progreso.`)
  }
}
