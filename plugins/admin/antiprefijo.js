import config from '../../config.js'

export default {
  name: 'antiprefijo',
  alias: [],
  category: 'admin',
  desc: 'Comando antiprefijo',
  usage: 'antiprefijo',
  cooldown: 2,
  admin: true,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.antiprefijo* disponible. Implementación en progreso.`)
  }
}
