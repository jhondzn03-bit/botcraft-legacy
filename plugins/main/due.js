import config from '../../config.js'

export default {
  name: 'due',
  alias: [],
  category: 'main',
  desc: 'Comando due',
  usage: 'due',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.due* disponible. Implementación en progreso.`)
  }
}
