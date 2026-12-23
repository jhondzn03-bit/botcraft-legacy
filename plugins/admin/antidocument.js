import config from '../../config.js'

export default {
  name: 'antidocument',
  alias: [],
  category: 'admin',
  desc: 'Comando antidocument',
  usage: 'antidocument',
  cooldown: 2,
  admin: true,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.antidocument* disponible. Implementación en progreso.`)
  }
}
