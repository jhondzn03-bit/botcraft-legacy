import config from '../../config.js'

export default {
  name: 'pescar',
  alias: [],
  category: 'juegos',
  desc: 'Comando pescar',
  usage: 'pescar',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.pescar* disponible. Implementación en progreso.`)
  }
}
