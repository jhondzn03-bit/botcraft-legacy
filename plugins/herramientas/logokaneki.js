import config from '../../config.js'

export default {
  name: 'logokaneki',
  alias: [],
  category: 'herramientas',
  desc: 'Comando logokaneki',
  usage: 'logokaneki',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.logokaneki*. Implementación en progreso.`)
  }
}
