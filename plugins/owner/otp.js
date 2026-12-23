import config from '../../config.js'

export default {
  name: 'otp',
  alias: [],
  category: 'owner',
  desc: 'Comando otp',
  usage: 'otp',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.otp*. Implementación en progreso.`)
  }
}
