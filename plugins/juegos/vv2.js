import config from '../../config.js'

export default {
  name: 'vv2',
  alias: [],
  category: 'juegos',
  desc: 'Comando vv2',
  usage: 'vv2',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.vv2* disponible. Implementación en progreso.`)
  }
}
