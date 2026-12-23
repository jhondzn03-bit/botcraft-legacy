import config from '../../config.js'

export default {
  name: 'delcmd',
  alias: [],
  category: 'owner',
  desc: 'Comando delcmd',
  usage: 'delcmd',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.delcmd*. Implementación en progreso.`)
  }
}
