import config from '../../config.js'

export default {
  name: 'formarpareja',
  alias: [],
  category: 'fun',
  desc: 'Comando formarpareja',
  usage: 'formarpareja',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.formarpareja*. Implementación en progreso.`)
  }
}
