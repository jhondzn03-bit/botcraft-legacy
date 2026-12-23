import config from '../../config.js'

export default {
  name: 'seduce',
  alias: [],
  category: 'anime',
  desc: 'Comando seduce',
  usage: 'seduce',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.seduce*. Implementación en progreso.`)
  }
}
