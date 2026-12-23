import config from '../../config.js'

export default {
  name: 'renameplugin',
  alias: [],
  category: 'owner',
  desc: 'Comando renameplugin',
  usage: 'renameplugin',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.renameplugin*. Implementación en progreso.`)
  }
}
