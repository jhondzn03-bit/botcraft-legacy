import config from '../../config.js'

export default {
  name: 'menubienvenidas',
  alias: [],
  category: 'group',
  desc: 'Comando menubienvenidas',
  usage: 'menubienvenidas',
  cooldown: 2,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.menubienvenidas* disponible. Implementación en progreso.`)
  }
}
