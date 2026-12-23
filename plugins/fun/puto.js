import config from '../../config.js'

export default {
  name: 'puto',
  alias: [],
  category: 'fun',
  desc: 'Comando puto',
  usage: 'puto',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.puto*. Implementación en progreso.`)
  }
}
