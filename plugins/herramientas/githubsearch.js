import config from '../../config.js'

export default {
  name: 'githubsearch',
  alias: [],
  category: 'herramientas',
  desc: 'Comando githubsearch',
  usage: 'githubsearch',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.githubsearch*. Implementación en progreso.`)
  }
}
