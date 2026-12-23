import config from '../../config.js'

export default {
  name: 'id',
  alias: [],
  category: 'herramientas',
  desc: 'Comando id',
  usage: 'id',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.id* disponible. Implementación en progreso.`)
  }
}
