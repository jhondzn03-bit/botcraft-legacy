import config from '../../config.js'

export default {
  name: 'gen',
  alias: [],
  category: 'herramientas',
  desc: 'Comando gen',
  usage: 'gen',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.gen*. Implementación en progreso.`)
  }
}
