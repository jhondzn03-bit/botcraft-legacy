import config from '../../config.js'

export default {
  name: 'anticontact',
  alias: [],
  category: 'admin',
  desc: 'Comando anticontact',
  usage: 'anticontact',
  cooldown: 2,
  admin: true,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.anticontact* disponible. Implementación en progreso.`)
  }
}
