import config from '../../config.js'

export default {
  name: 'upvote',
  alias: [],
  category: 'group',
  desc: 'Comando upvote',
  usage: 'upvote',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.upvote*. Implementación en progreso.`)
  }
}
