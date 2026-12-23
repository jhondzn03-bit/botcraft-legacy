import config from '../../config.js'

export default {
  name: 'delvote',
  alias: [],
  category: 'group',
  desc: 'Comando delvote',
  usage: 'delvote',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.delvote*. Implementación en progreso.`)
  }
}
