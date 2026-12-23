import config from '../../config.js'

export default {
  name: 'antiaudio',
  alias: [],
  category: 'admin',
  desc: 'Comando antiaudio',
  usage: 'antiaudio',
  cooldown: 2,
  admin: true,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.antiaudio* disponible. Implementación en progreso.`)
  }
}
