import config from '../../config.js'

export default {
  name: 'topingenieros',
  alias: [],
  category: 'fun',
  desc: 'Comando topingenieros',
  usage: 'topingenieros',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.topingenieros* disponible. Implementación en progreso.`)
  }
}
