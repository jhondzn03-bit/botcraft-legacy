import config from '../../config.js'

export default {
  name: 'gpt',
  alias: [],
  category: 'herramientas',
  desc: 'Comando gpt',
  usage: 'gpt',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.gpt* disponible. Implementación en progreso.`)
  }
}
