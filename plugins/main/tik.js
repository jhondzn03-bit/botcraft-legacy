import config from '../../config.js'

export default {
  name: 'tik',
  alias: [],
  category: 'main',
  desc: 'Comando tik',
  usage: 'tik',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.tik* disponible. Implementación en progreso.`)
  }
}
