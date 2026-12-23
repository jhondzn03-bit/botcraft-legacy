import config from '../../config.js'

export default {
  name: 'reconnectbots',
  alias: [],
  category: 'owner',
  desc: 'Comando reconnectbots',
  usage: 'reconnectbots',
  cooldown: 2,
  owner: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.reconnectbots* disponible. Implementación en progreso.`)
  }
}
