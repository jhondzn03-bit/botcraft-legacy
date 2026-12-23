import config from '../../config.js'

export default {
  name: 'ip2',
  alias: [],
  category: 'herramientas',
  desc: 'Comando ip2',
  usage: 'ip2',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.ip2* disponible. Implementación en progreso.`)
  }
}
