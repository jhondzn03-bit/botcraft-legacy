import config from '../../config.js'

export default {
  name: 'leavegcall',
  alias: [],
  category: 'group',
  desc: 'Comando leavegcall',
  usage: 'leavegcall',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.leavegcall*. Implementación en progreso.`)
  }
}
