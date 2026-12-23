import config from '../../config.js'

export default {
  name: 'clk',
  alias: [],
  category: 'juegos',
  desc: 'Comando clk',
  usage: 'clk',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.clk* disponible. Implementación en progreso.`)
  }
}
