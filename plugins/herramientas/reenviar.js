import config from '../../config.js'

export default {
  name: 'reenviar',
  alias: [],
  category: 'herramientas',
  desc: 'Comando reenviar',
  usage: 'reenviar',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.reenviar*. Implementación en progreso.`)
  }
}
