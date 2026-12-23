import config from '../../config.js'

export default {
  name: 'npmsearch',
  alias: [],
  category: 'herramientas',
  desc: 'Comando npmsearch',
  usage: 'npmsearch',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.npmsearch*. Implementación en progreso.`)
  }
}
