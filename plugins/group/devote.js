import config from '../../config.js'

export default {
  name: 'devote',
  alias: [],
  category: 'group',
  desc: 'Comando devote',
  usage: 'devote',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.devote*. Implementación en progreso.`)
  }
}
