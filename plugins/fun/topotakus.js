import config from '../../config.js'

export default {
  name: 'topotakus',
  alias: [],
  category: 'fun',
  desc: 'Comando topotakus',
  usage: 'topotakus',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.topotakus* disponible. Implementación en progreso.`)
  }
}
