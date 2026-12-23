import config from '../../config.js'

export default {
  name: 'getbio',
  alias: [],
  category: 'group',
  desc: 'Comando getbio',
  usage: 'getbio',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.getbio*. Implementación en progreso.`)
  }
}
