import config from '../../config.js'

export default {
  name: 'logos',
  alias: [],
  category: 'herramientas',
  desc: 'Comando logos',
  usage: 'logos',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.logos*. Implementación en progreso.`)
  }
}
