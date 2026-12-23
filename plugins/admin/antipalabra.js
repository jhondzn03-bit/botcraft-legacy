import config from '../../config.js'

export default {
  name: 'antipalabra',
  alias: [],
  category: 'admin',
  desc: 'Comando antipalabra',
  usage: 'antipalabra',
  cooldown: 2,
  admin: true,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.antipalabra* disponible. Implementación en progreso.`)
  }
}
