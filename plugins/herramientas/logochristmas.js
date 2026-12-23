import config from '../../config.js'

export default {
  name: 'logochristmas',
  alias: [],
  category: 'herramientas',
  desc: 'Comando logochristmas',
  usage: 'logochristmas',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.logochristmas*. Implementación en progreso.`)
  }
}
