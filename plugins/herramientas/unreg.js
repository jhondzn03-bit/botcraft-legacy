import config from '../../config.js'

export default {
  name: 'unreg',
  alias: [],
  category: 'herramientas',
  desc: 'Comando unreg',
  usage: 'unreg',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.unreg*. Implementación en progreso.`)
  }
}
