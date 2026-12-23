import config from '../../config.js'

export default {
  name: 'critico',
  alias: [],
  category: 'fun',
  desc: 'Comando critico',
  usage: 'critico',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.critico*. Implementación en progreso.`)
  }
}
