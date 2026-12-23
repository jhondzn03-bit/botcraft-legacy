import config from '../../config.js'

export default {
  name: 'petshop',
  alias: [],
  category: 'economia',
  desc: 'Comando petshop',
  usage: 'petshop',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.petshop*. Implementación en progreso.`)
  }
}
