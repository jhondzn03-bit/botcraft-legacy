import config from '../../config.js'

export default {
  name: 'cuadrilatero',
  alias: [],
  category: 'juegos',
  desc: 'Comando cuadrilatero',
  usage: 'cuadrilatero',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.cuadrilatero* disponible. Implementación en progreso.`)
  }
}
