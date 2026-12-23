import config from '../../config.js'

export default {
  name: 'horoscopo',
  alias: [],
  category: 'herramientas',
  desc: 'Comando horoscopo',
  usage: 'horoscopo',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.horoscopo* disponible. Implementación en progreso.`)
  }
}
