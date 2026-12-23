import config from '../../config.js'

export default {
  name: 'staff',
  alias: [],
  category: 'group',
  desc: 'Comando staff',
  usage: 'staff',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.staff*. Implementación en progreso.`)
  }
}
