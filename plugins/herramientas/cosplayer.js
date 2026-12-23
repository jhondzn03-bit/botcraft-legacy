import config from '../../config.js'

export default {
  name: 'cosplayer',
  alias: [],
  category: 'herramientas',
  desc: 'Comando cosplayer',
  usage: 'cosplayer',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.cosplayer*. Implementación en progreso.`)
  }
}
