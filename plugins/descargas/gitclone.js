import config from '../../config.js'

export default {
  name: 'gitclone',
  alias: [],
  category: 'descargas',
  desc: 'Comando gitclone',
  usage: 'gitclone',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.gitclone*. Implementación en progreso.`)
  }
}
