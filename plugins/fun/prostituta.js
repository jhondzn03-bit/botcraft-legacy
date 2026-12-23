import config from '../../config.js'

export default {
  name: 'prostituta',
  alias: [],
  category: 'fun',
  desc: 'Comando prostituta',
  usage: 'prostituta',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.prostituta*. Implementación en progreso.`)
  }
}
