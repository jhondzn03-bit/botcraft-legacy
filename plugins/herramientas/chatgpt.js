import config from '../../config.js'

export default {
  name: 'chatgpt',
  alias: [],
  category: 'herramientas',
  desc: 'Comando chatgpt',
  usage: 'chatgpt',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.chatgpt*. Implementación en progreso.`)
  }
}
