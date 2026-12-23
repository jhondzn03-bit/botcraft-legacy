import config from '../../config.js'

export default {
  name: 'listjadibot',
  alias: [],
  category: 'owner',
  desc: 'Comando listjadibot',
  usage: 'listjadibot',
  cooldown: 2,
  owner: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.listjadibot* disponible. Implementación en progreso.`)
  }
}
