import config from '../../config.js'

export default {
  name: 'vernotas',
  alias: [],
  category: 'group',
  desc: 'Comando vernotas',
  usage: 'vernotas',
  cooldown: 2,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.vernotas* disponible. Implementación en progreso.`)
  }
}
