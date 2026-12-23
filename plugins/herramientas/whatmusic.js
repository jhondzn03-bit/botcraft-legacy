import config from '../../config.js'

export default {
  name: 'whatmusic',
  alias: [],
  category: 'herramientas',
  desc: 'Comando whatmusic',
  usage: 'whatmusic',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.whatmusic*. Implementación en progreso.`)
  }
}
