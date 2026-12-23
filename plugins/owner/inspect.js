import config from '../../config.js'

export default {
  name: 'inspect',
  alias: [],
  category: 'owner',
  desc: 'Comando inspect',
  usage: 'inspect',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.inspect*. Implementación en progreso.`)
  }
}
