import config from '../../config.js'

export default {
  name: 'pokebatalla',
  alias: [],
  category: 'juegos',
  desc: 'Comando pokebatalla',
  usage: 'pokebatalla',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.pokebatalla* disponible. Implementación en progreso.`)
  }
}
