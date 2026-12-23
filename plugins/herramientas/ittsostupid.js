import config from '../../config.js'

export default {
  name: 'ittsostupid',
  alias: [],
  category: 'herramientas',
  desc: 'Comando ittsostupid',
  usage: 'ittsostupid',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.ittsostupid*. Implementación en progreso.`)
  }
}
