import config from '../../config.js'

export default {
  name: 'autoadm',
  alias: [],
  category: 'owner',
  desc: 'Comando autoadm',
  usage: 'autoadm',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.autoadm*. Implementación en progreso.`)
  }
}
