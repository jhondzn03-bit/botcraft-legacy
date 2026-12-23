import config from '../../config.js'

export default {
  name: 'google',
  alias: [],
  category: 'herramientas',
  desc: 'Comando google',
  usage: 'google',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.google* disponible. Implementación en progreso.`)
  }
}
