import config from '../../config.js'

export default {
  name: 'getcaption',
  alias: [],
  category: 'herramientas',
  desc: 'Comando getcaption',
  usage: 'getcaption',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.getcaption*. Implementación en progreso.`)
  }
}
