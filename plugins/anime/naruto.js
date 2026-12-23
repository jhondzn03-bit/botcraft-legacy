import config from '../../config.js'

export default {
  name: 'naruto',
  alias: [],
  category: 'anime',
  desc: 'Comando naruto',
  usage: 'naruto',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.naruto*. Implementación en progreso.`)
  }
}
