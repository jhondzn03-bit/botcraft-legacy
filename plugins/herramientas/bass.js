import config from '../../config.js'

export default {
  name: 'bass',
  alias: [],
  category: 'herramientas',
  desc: 'Comando bass',
  usage: 'bass',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.bass*. Implementación en progreso.`)
  }
}
