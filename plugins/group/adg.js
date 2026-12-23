import config from '../../config.js'

export default {
  name: 'adg',
  alias: [],
  category: 'group',
  desc: 'Comando adg',
  usage: 'adg',
  cooldown: 2,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.adg* disponible. Implementación en progreso.`)
  }
}
