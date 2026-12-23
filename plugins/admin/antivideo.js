import config from '../../config.js'

export default {
  name: 'antivideo',
  alias: [],
  category: 'admin',
  desc: 'Comando antivideo',
  usage: 'antivideo',
  cooldown: 2,
  admin: true,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.antivideo* disponible. Implementación en progreso.`)
  }
}
