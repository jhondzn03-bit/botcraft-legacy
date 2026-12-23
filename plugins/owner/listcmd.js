import config from '../../config.js'

export default {
  name: 'listcmd',
  alias: [],
  category: 'owner',
  desc: 'Comando listcmd',
  usage: 'listcmd',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.listcmd*. Implementación en progreso.`)
  }
}
