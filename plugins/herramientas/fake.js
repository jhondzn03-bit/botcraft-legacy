import config from '../../config.js'

export default {
  name: 'fake',
  alias: [],
  category: 'herramientas',
  desc: 'Comando fake',
  usage: 'fake',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.fake*. Implementación en progreso.`)
  }
}
