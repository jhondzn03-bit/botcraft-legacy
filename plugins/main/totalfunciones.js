import config from '../../config.js'

export default {
  name: 'totalfunciones',
  alias: [],
  category: 'main',
  desc: 'Comando totalfunciones',
  usage: 'totalfunciones',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.totalfunciones*. Implementación en progreso.`)
  }
}
