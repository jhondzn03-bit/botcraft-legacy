import config from '../../config.js'

export default {
  name: 'backup',
  alias: [],
  category: 'owner',
  desc: 'Comando backup',
  usage: 'backup',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.backup*. Implementación en progreso.`)
  }
}
