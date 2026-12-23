import config from '../../config.js'

export default {
  name: 'setchattime',
  alias: [],
  category: 'herramientas',
  desc: 'Comando setchattime',
  usage: 'setchattime',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.setchattime*. Implementación en progreso.`)
  }
}
