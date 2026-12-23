import config from '../../config.js'

export default {
  name: 'setgenre',
  alias: [],
  category: 'fun',
  desc: 'Comando setgenre',
  usage: 'setgenre',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.setgenre* disponible. Implementación en progreso.`)
  }
}
