import config from '../../config.js'

export default {
  name: 'simular',
  alias: [],
  category: 'group',
  desc: 'Comando simular',
  usage: 'simular',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.simular*. Implementación en progreso.`)
  }
}
