import config from '../../config.js'

export default {
  name: 'ping',
  alias: ['velocidad', 'p'],
  category: 'main',
  desc: 'Mide la latencia del bot',
  usage: 'ping',
  cooldown: 2,
  async run(m) {
    const start = Date.now()
    await m.reply(`🏓 *Pong!*\n\n${config.headerEmoji} *${config.botName}*\n⚡ Latencia: *${Date.now() - start} ms*`)
  }
}
