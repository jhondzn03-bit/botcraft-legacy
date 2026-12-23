import config from '../../config.js'

export default {
  name: 'tupai',
  alias: [],
  category: 'herramientas',
  desc: 'Comando tupai',
  usage: 'tupai',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.tupai*. Implementación en progreso.`)
  }
}
