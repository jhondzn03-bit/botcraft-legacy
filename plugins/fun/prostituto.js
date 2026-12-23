import config from '../../config.js'

export default {
  name: 'prostituto',
  alias: [],
  category: 'fun',
  desc: 'Comando prostituto',
  usage: 'prostituto',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.prostituto*. Implementación en progreso.`)
  }
}
