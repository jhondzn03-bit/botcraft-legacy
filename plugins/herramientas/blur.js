import config from '../../config.js'

export default {
  name: 'blur',
  alias: [],
  category: 'herramientas',
  desc: 'Comando blur',
  usage: 'blur',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.blur*. Implementación en progreso.`)
  }
}
