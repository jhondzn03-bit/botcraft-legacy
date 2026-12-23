import config from '../../config.js'

export default {
  name: 'oadd',
  alias: [],
  category: 'owner',
  desc: 'Comando oadd',
  usage: 'oadd',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.oadd*. Implementación en progreso.`)
  }
}
