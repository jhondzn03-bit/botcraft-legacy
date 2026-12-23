import config from '../../config.js'

export default {
  name: 'groupsearch',
  alias: [],
  category: 'herramientas',
  desc: 'Comando groupsearch',
  usage: 'groupsearch',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.groupsearch*. Implementación en progreso.`)
  }
}
