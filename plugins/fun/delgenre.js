import config from '../../config.js'

export default {
  name: 'delgenre',
  alias: [],
  category: 'fun',
  desc: 'Comando delgenre',
  usage: 'delgenre',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.delgenre* disponible. Implementación en progreso.`)
  }
}
