import config from '../../config.js'

export default {
  name: 'patricio',
  alias: [],
  category: 'herramientas',
  desc: 'Comando patricio',
  usage: 'patricio',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.patricio*. Implementación en progreso.`)
  }
}
