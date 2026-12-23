import config from '../../config.js'

export default {
  name: 'reunionstaff',
  alias: [],
  category: 'owner',
  desc: 'Comando reunionstaff',
  usage: 'reunionstaff',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.reunionstaff*. Implementación en progreso.`)
  }
}
