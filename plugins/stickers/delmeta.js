import config from '../../config.js'

export default {
  name: 'delmeta',
  alias: [],
  category: 'stickers',
  desc: 'Comando delmeta',
  usage: 'delmeta',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.delmeta* disponible. Implementación en progreso.`)
  }
}
