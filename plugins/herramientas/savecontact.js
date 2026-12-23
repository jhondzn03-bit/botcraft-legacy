import config from '../../config.js'

export default {
  name: 'savecontact',
  alias: [],
  category: 'herramientas',
  desc: 'Comando savecontact',
  usage: 'savecontact',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.savecontact*. Implementación en progreso.`)
  }
}
