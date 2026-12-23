import config from '../../config.js'

export default {
  name: 'listvote',
  alias: [],
  category: 'group',
  desc: 'Comando listvote',
  usage: 'listvote',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.listvote*. Implementación en progreso.`)
  }
}
