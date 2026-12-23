import config from '../../config.js'

export default {
  name: 'anticaracter',
  alias: [],
  category: 'admin',
  desc: 'Comando anticaracter',
  usage: 'anticaracter',
  cooldown: 2,
  admin: true,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.anticaracter* disponible. Implementación en progreso.`)
  }
}
