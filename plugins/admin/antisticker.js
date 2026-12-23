import config from '../../config.js'

export default {
  name: 'antisticker',
  alias: [],
  category: 'admin',
  desc: 'Comando antisticker',
  usage: 'antisticker',
  cooldown: 2,
  admin: true,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.antisticker* disponible. Implementación en progreso.`)
  }
}
