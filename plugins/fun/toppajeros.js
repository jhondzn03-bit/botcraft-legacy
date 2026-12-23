import config from '../../config.js'

export default {
  name: 'toppajeros',
  alias: [],
  category: 'fun',
  desc: 'Comando toppajeros',
  usage: 'toppajeros',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.toppajeros* disponible. Implementación en progreso.`)
  }
}
