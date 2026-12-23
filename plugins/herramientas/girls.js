import config from '../../config.js'

export default {
  name: 'girls',
  alias: [],
  category: 'herramientas',
  desc: 'Comando girls',
  usage: 'girls',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.girls* disponible. Implementación en progreso.`)
  }
}
