import config from '../../config.js'

export default {
  name: 'kicktodos',
  alias: [],
  category: 'group',
  desc: 'Comando kicktodos',
  usage: 'kicktodos',
  cooldown: 2,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.kicktodos* disponible. Implementación en progreso.`)
  }
}
