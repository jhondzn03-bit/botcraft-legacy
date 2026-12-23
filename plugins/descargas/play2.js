import config from '../../config.js'

export default {
  name: 'play2',
  alias: [],
  category: 'descargas',
  desc: 'Comando play2',
  usage: 'play2',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.play2* disponible. Implementación en progreso.`)
  }
}
