import config from '../../config.js'

export default {
  name: 'saveplugin',
  alias: [],
  category: 'owner',
  desc: 'Comando saveplugin',
  usage: 'saveplugin',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.saveplugin*. Implementación en progreso.`)
  }
}
