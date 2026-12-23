import config from '../../config.js'

export default {
  name: 'iqtest',
  alias: [],
  category: 'juegos',
  desc: 'Comando iqtest',
  usage: 'iqtest',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.iqtest* disponible. Implementación en progreso.`)
  }
}
