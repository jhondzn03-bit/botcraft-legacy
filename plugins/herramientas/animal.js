import config from '../../config.js'

export default {
  name: 'animal',
  alias: [],
  category: 'herramientas',
  desc: 'Comando animal',
  usage: 'animal',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.animal*. Implementación en progreso.`)
  }
}
