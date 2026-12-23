import config from '../../config.js'

export default {
  name: 'evolucionar',
  alias: [],
  category: 'juegos',
  desc: 'Comando evolucionar',
  usage: 'evolucionar',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.evolucionar* disponible. Implementación en progreso.`)
  }
}
