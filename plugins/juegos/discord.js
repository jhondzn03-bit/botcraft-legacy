import config from '../../config.js'

export default {
  name: 'discord',
  alias: [],
  category: 'juegos',
  desc: 'Comando discord',
  usage: 'discord',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.discord* disponible. Implementación en progreso.`)
  }
}
