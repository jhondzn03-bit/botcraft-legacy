import config from '../../config.js'

export default {
  name: 'unbanuser',
  alias: [],
  category: 'owner',
  desc: 'Comando unbanuser',
  usage: 'unbanuser',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.unbanuser*. Implementación en progreso.`)
  }
}
