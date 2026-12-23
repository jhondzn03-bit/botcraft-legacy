import config from '../../config.js'

export default {
  name: 'fijar',
  alias: [],
  category: 'group',
  desc: 'Comando fijar',
  usage: 'fijar',
  cooldown: 2,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.fijar* disponible. Implementación en progreso.`)
  }
}
