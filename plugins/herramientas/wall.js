import config from '../../config.js'

export default {
  name: 'wall',
  alias: [],
  category: 'herramientas',
  desc: 'Comando wall',
  usage: 'wall',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.wall* disponible. Implementación en progreso.`)
  }
}
