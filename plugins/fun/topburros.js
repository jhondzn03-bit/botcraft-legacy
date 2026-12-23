import config from '../../config.js'

export default {
  name: 'topburros',
  alias: [],
  category: 'fun',
  desc: 'Comando topburros',
  usage: 'topburros',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.topburros* disponible. Implementación en progreso.`)
  }
}
