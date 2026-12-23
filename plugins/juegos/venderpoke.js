import config from '../../config.js'

export default {
  name: 'venderpoke',
  alias: [],
  category: 'juegos',
  desc: 'Comando venderpoke',
  usage: 'venderpoke',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.venderpoke* disponible. Implementación en progreso.`)
  }
}
