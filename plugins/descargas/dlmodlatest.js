import config from '../../config.js'

export default {
  name: 'dlmodlatest',
  alias: [],
  category: 'descargas',
  desc: 'Comando dlmodlatest',
  usage: 'dlmodlatest',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.dlmodlatest*. Implementación en progreso.`)
  }
}
