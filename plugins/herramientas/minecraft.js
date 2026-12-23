import config from '../../config.js'

export default {
  name: 'minecraft',
  alias: [],
  category: 'herramientas',
  desc: 'Comando minecraft',
  usage: 'minecraft',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.minecraft*. Implementación en progreso.`)
  }
}
