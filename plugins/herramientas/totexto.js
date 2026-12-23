import config from '../../config.js'

export default {
  name: 'totexto',
  alias: [],
  category: 'herramientas',
  desc: 'Comando totexto',
  usage: 'totexto',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.totexto*. Implementación en progreso.`)
  }
}
