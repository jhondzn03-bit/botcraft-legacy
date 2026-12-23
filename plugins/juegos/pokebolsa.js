import config from '../../config.js'

export default {
  name: 'pokebolsa',
  alias: [],
  category: 'juegos',
  desc: 'Comando pokebolsa',
  usage: 'pokebolsa',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.pokebolsa* disponible. Implementación en progreso.`)
  }
}
