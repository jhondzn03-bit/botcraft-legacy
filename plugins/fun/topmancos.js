import config from '../../config.js'

export default {
  name: 'topmancos',
  alias: [],
  category: 'fun',
  desc: 'Comando topmancos',
  usage: 'topmancos',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.topmancos* disponible. Implementación en progreso.`)
  }
}
