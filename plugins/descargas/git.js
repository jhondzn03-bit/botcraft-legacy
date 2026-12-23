import config from '../../config.js'

export default {
  name: 'git',
  alias: [],
  category: 'descargas',
  desc: 'Comando git',
  usage: 'git',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.git* disponible. Implementación en progreso.`)
  }
}
