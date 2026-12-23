import config from '../../config.js'

export default {
  name: 'logocorazon',
  alias: [],
  category: 'herramientas',
  desc: 'Comando logocorazon',
  usage: 'logocorazon',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.logocorazon*. Implementación en progreso.`)
  }
}
