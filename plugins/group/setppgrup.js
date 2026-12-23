import config from '../../config.js'

export default {
  name: 'setppgrup',
  alias: [],
  category: 'group',
  desc: 'Comando setppgrup',
  usage: 'setppgrup',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.setppgrup*. Implementación en progreso.`)
  }
}
