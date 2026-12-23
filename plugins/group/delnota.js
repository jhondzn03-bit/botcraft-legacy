import config from '../../config.js'

export default {
  name: 'delnota',
  alias: [],
  category: 'group',
  desc: 'Comando delnota',
  usage: 'delnota',
  cooldown: 2,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.delnota* disponible. Implementación en progreso.`)
  }
}
