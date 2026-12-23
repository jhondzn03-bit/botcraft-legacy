import config from '../../config.js'

export default {
  name: 'randomprofile',
  alias: [],
  category: 'herramientas',
  desc: 'Comando randomprofile',
  usage: 'randomprofile',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.randomprofile*. Implementación en progreso.`)
  }
}
