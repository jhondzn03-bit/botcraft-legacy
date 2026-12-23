import config from '../../config.js'

export default {
  name: 'cregistrar',
  alias: [],
  category: 'herramientas',
  desc: 'Comando cregistrar',
  usage: 'cregistrar',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.cregistrar*. Implementación en progreso.`)
  }
}
