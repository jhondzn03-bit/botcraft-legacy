import config from '../../config.js'

export default {
  name: 'personalidad',
  alias: [],
  category: 'fun',
  desc: 'Comando personalidad',
  usage: 'personalidad',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.personalidad*. Implementación en progreso.`)
  }
}
