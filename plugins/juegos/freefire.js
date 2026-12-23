import config from '../../config.js'

export default {
  name: 'freefire',
  alias: [],
  category: 'juegos',
  desc: 'Comando freefire',
  usage: 'freefire',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.freefire* disponible. Implementación en progreso.`)
  }
}
