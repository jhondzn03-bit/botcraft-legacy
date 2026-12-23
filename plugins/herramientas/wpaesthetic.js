import config from '../../config.js'

export default {
  name: 'wpaesthetic',
  alias: [],
  category: 'herramientas',
  desc: 'Comando wpaesthetic',
  usage: 'wpaesthetic',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.wpaesthetic*. Implementación en progreso.`)
  }
}
