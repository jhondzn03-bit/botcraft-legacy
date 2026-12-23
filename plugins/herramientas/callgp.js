import config from '../../config.js'

export default {
  name: 'callgp',
  alias: [],
  category: 'herramientas',
  desc: 'Comando callgp',
  usage: 'callgp',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.callgp*. Implementación en progreso.`)
  }
}
