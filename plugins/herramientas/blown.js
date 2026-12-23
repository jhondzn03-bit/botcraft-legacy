import config from '../../config.js'

export default {
  name: 'blown',
  alias: [],
  category: 'herramientas',
  desc: 'Comando blown',
  usage: 'blown',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.blown*. Implementación en progreso.`)
  }
}
