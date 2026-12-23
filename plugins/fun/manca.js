import config from '../../config.js'

export default {
  name: 'manca',
  alias: [],
  category: 'fun',
  desc: 'Comando manca',
  usage: 'manca',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.manca*. Implementación en progreso.`)
  }
}
