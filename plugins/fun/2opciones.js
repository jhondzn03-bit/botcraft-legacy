import config from '../../config.js'

export default {
  name: '2opciones',
  alias: [],
  category: 'fun',
  desc: 'Comando 2opciones',
  usage: '2opciones',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.2opciones*. Implementación en progreso.`)
  }
}
