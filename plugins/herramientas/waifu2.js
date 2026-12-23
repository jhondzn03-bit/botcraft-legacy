import config from '../../config.js'

export default {
  name: 'waifu2',
  alias: [],
  category: 'herramientas',
  desc: 'Comando waifu2',
  usage: 'waifu2',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.waifu2* disponible. Implementación en progreso.`)
  }
}
