import config from '../../config.js'

export default {
  name: 'miner',
  alias: [],
  category: 'juegos',
  desc: 'Comando miner',
  usage: 'miner',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.miner* disponible. Implementación en progreso.`)
  }
}
