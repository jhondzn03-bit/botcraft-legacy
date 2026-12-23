import config from '../../config.js'

export default {
  name: 'zodiac',
  alias: [],
  category: 'herramientas',
  desc: 'Comando zodiac',
  usage: 'zodiac',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.zodiac*. Implementación en progreso.`)
  }
}
