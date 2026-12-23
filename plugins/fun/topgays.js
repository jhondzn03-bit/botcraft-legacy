import config from '../../config.js'

export default {
  name: 'topgays',
  alias: [],
  category: 'fun',
  desc: 'Comando topgays',
  usage: 'topgays',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.topgays* disponible. Implementación en progreso.`)
  }
}
