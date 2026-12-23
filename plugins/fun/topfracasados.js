import config from '../../config.js'

export default {
  name: 'topfracasados',
  alias: [],
  category: 'fun',
  desc: 'Comando topfracasados',
  usage: 'topfracasados',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.topfracasados* disponible. Implementación en progreso.`)
  }
}
