import config from '../../config.js'

export default {
  name: 'unbanchat',
  alias: [],
  category: 'owner',
  desc: 'Comando unbanchat',
  usage: 'unbanchat',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.unbanchat*. Implementación en progreso.`)
  }
}
