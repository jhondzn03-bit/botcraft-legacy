import config from '../../config.js'

export default {
  name: 'delstickermeta',
  alias: [],
  category: 'stickers',
  desc: 'Comando delstickermeta',
  usage: 'delstickermeta',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.delstickermeta* disponible. Implementación en progreso.`)
  }
}
