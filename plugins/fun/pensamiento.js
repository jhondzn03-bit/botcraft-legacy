import config from '../../config.js'

export default {
  name: 'pensamiento',
  alias: [],
  category: 'fun',
  desc: 'Comando pensamiento',
  usage: 'pensamiento',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.pensamiento*. Implementación en progreso.`)
  }
}
