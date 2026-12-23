import config from '../../config.js'

export default {
  name: 'instagram',
  alias: [],
  category: 'descargas',
  desc: 'Comando instagram',
  usage: 'instagram',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.instagram* disponible. Implementación en progreso.`)
  }
}
