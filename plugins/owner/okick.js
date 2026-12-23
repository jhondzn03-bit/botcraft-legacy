import config from '../../config.js'

export default {
  name: 'okick',
  alias: [],
  category: 'owner',
  desc: 'Comando okick',
  usage: 'okick',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.okick*. Implementación en progreso.`)
  }
}
