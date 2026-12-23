import config from '../../config.js'

export default {
  name: 'logoneko',
  alias: [],
  category: 'herramientas',
  desc: 'Comando logoneko',
  usage: 'logoneko',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.logoneko*. Implementación en progreso.`)
  }
}
