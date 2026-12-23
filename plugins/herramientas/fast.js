import config from '../../config.js'

export default {
  name: 'fast',
  alias: [],
  category: 'herramientas',
  desc: 'Comando fast',
  usage: 'fast',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.fast*. Implementación en progreso.`)
  }
}
