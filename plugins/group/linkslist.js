import config from '../../config.js'

export default {
  name: 'linkslist',
  alias: [],
  category: 'group',
  desc: 'Comando linkslist',
  usage: 'linkslist',
  cooldown: 2,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.linkslist* disponible. Implementación en progreso.`)
  }
}
