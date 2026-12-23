import config from '../../config.js'

export default {
  name: 'text',
  alias: [],
  category: 'herramientas',
  desc: 'Comando text',
  usage: 'text',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.text* disponible. Implementación en progreso.`)
  }
}
