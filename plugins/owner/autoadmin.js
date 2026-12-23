import config from '../../config.js'

export default {
  name: 'autoadmin',
  alias: [],
  category: 'owner',
  desc: 'Comando autoadmin',
  usage: 'autoadmin',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.autoadmin*. Implementación en progreso.`)
  }
}
