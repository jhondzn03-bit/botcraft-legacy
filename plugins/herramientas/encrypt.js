import config from '../../config.js'

export default {
  name: 'encrypt',
  alias: [],
  category: 'herramientas',
  desc: 'Comando encrypt',
  usage: 'encrypt',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.encrypt*. Implementación en progreso.`)
  }
}
