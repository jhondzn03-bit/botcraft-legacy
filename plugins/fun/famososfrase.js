import config from '../../config.js'

export default {
  name: 'famososfrase',
  alias: [],
  category: 'fun',
  desc: 'Comando famososfrase',
  usage: 'famososfrase',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.famososfrase*. Implementación en progreso.`)
  }
}
