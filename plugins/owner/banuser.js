import config from '../../config.js'

export default {
  name: 'banuser',
  alias: [],
  category: 'owner',
  desc: 'Comando banuser',
  usage: 'banuser',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.banuser*. Implementación en progreso.`)
  }
}
