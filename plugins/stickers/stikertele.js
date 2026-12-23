import config from '../../config.js'

export default {
  name: 'stikertele',
  alias: [],
  category: 'stickers',
  desc: 'Comando stikertele',
  usage: 'stikertele',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.stikertele*. Implementación en progreso.`)
  }
}
