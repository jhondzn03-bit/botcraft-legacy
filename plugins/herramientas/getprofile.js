import config from '../../config.js'

export default {
  name: 'getprofile',
  alias: [],
  category: 'herramientas',
  desc: 'Comando getprofile',
  usage: 'getprofile',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.getprofile*. Implementación en progreso.`)
  }
}
