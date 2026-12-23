import config from '../../config.js'

export default {
  name: 'bcgc',
  alias: [],
  category: 'owner',
  desc: 'Comando bcgc',
  usage: 'bcgc',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.bcgc*. Implementación en progreso.`)
  }
}
