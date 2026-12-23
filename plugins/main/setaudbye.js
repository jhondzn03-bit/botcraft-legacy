import config from '../../config.js'

export default {
  name: 'setaudbye',
  alias: [],
  category: 'main',
  desc: 'Comando setaudbye',
  usage: 'setaudbye',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.setaudbye* disponible. Implementación en progreso.`)
  }
}
