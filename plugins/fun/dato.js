import config from '../../config.js'

export default {
  name: 'dato',
  alias: [],
  category: 'fun',
  desc: 'Comando dato',
  usage: 'dato',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.dato*. Implementación en progreso.`)
  }
}
