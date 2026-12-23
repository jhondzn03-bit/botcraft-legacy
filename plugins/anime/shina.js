import config from '../../config.js'

export default {
  name: 'shina',
  alias: [],
  category: 'anime',
  desc: 'Comando shina',
  usage: 'shina',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.shina*. Implementación en progreso.`)
  }
}
