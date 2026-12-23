import config from '../../config.js'

export default {
  name: 'resetlink',
  alias: [],
  category: 'group',
  desc: 'Comando resetlink',
  usage: 'resetlink',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.resetlink*. Implementación en progreso.`)
  }
}
