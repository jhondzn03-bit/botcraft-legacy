import config from '../../config.js'

export default {
  name: 'logosad',
  alias: [],
  category: 'herramientas',
  desc: 'Comando logosad',
  usage: 'logosad',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.logosad*. Implementación en progreso.`)
  }
}
