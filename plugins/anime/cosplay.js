import config from '../../config.js'

export default {
  name: 'cosplay',
  alias: [],
  category: 'anime',
  desc: 'Comando cosplay',
  usage: 'cosplay',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.cosplay*. Implementación en progreso.`)
  }
}
