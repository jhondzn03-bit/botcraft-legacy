import config from '../../config.js'

export default {
  name: 'poketienda',
  alias: [],
  category: 'juegos',
  desc: 'Comando poketienda',
  usage: 'poketienda',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.poketienda* disponible. Implementación en progreso.`)
  }
}
