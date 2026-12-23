import config from '../../config.js'

export default {
  name: 'corean',
  alias: [],
  category: 'herramientas',
  desc: 'Comando corean',
  usage: 'corean',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.corean* disponible. Implementación en progreso.`)
  }
}
