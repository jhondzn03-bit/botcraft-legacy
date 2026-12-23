import config from '../../config.js'

export default {
  name: 'antiimg',
  alias: [],
  category: 'admin',
  desc: 'Comando antiimg',
  usage: 'antiimg',
  cooldown: 2,
  admin: true,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.antiimg* disponible. Implementación en progreso.`)
  }
}
