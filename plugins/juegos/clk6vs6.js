import config from '../../config.js'

export default {
  name: 'clk6vs6',
  alias: [],
  category: 'juegos',
  desc: 'Comando clk6vs6',
  usage: 'clk6vs6',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.clk6vs6* disponible. Implementación en progreso.`)
  }
}
