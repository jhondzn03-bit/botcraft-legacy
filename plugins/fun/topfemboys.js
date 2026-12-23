import config from '../../config.js'

export default {
  name: 'topfemboys',
  alias: [],
  category: 'fun',
  desc: 'Comando topfemboys',
  usage: 'topfemboys',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.topfemboys* disponible. Implementación en progreso.`)
  }
}
