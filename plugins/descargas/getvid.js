import config from '../../config.js'

export default {
  name: 'getvid',
  alias: [],
  category: 'descargas',
  desc: 'Comando getvid',
  usage: 'getvid',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.getvid*. Implementación en progreso.`)
  }
}
