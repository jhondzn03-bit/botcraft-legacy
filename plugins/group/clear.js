import config from '../../config.js'

export default {
  name: 'clear',
  alias: [],
  category: 'group',
  desc: 'Comando clear',
  usage: 'clear',
  cooldown: 2,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.clear* disponible. Implementación en progreso.`)
  }
}
