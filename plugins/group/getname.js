import config from '../../config.js'

export default {
  name: 'getname',
  alias: [],
  category: 'group',
  desc: 'Comando getname',
  usage: 'getname',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.getname*. Implementación en progreso.`)
  }
}
