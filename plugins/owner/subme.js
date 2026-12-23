import config from '../../config.js'

export default {
  name: 'subme',
  alias: [],
  category: 'owner',
  desc: 'Comando subme',
  usage: 'subme',
  cooldown: 2,
  owner: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.subme* disponible. Implementación en progreso.`)
  }
}
