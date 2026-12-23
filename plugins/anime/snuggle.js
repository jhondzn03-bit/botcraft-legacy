import config from '../../config.js'

export default {
  name: 'snuggle',
  alias: [],
  category: 'anime',
  desc: 'Comando snuggle',
  usage: 'snuggle',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.snuggle*. Implementación en progreso.`)
  }
}
