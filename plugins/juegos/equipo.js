import config from '../../config.js'

export default {
  name: 'equipo',
  alias: [],
  category: 'juegos',
  desc: 'Comando equipo',
  usage: 'equipo',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.equipo* disponible. Implementación en progreso.`)
  }
}
