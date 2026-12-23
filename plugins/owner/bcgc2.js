import config from '../../config.js'

export default {
  name: 'bcgc2',
  alias: [],
  category: 'owner',
  desc: 'Comando bcgc2',
  usage: 'bcgc2',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.bcgc2*. Implementación en progreso.`)
  }
}
