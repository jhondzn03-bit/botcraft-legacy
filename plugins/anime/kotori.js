import config from '../../config.js'

export default {
  name: 'kotori',
  alias: [],
  category: 'anime',
  desc: 'Comando kotori',
  usage: 'kotori',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.kotori*. Implementación en progreso.`)
  }
}
