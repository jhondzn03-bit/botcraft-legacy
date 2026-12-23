import config from '../../config.js'

export default {
  name: 'antimention',
  alias: [],
  category: 'admin',
  desc: 'Comando antimention',
  usage: 'antimention',
  cooldown: 2,
  admin: true,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.antimention* disponible. Implementación en progreso.`)
  }
}
