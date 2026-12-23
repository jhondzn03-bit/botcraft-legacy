import config from '../../config.js'

export default {
  name: 'openai',
  alias: [],
  category: 'herramientas',
  desc: 'Comando openai',
  usage: 'openai',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.openai*. Implementación en progreso.`)
  }
}
