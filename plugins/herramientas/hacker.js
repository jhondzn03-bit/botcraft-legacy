import config from '../../config.js'

export default {
  name: 'hacker',
  alias: [],
  category: 'herramientas',
  desc: 'Comando hacker',
  usage: 'hacker',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.hacker*. Implementación en progreso.`)
  }
}
