import config from '../../config.js'

export default {
  name: 'antitraba',
  alias: [],
  category: 'herramientas',
  desc: 'Comando antitraba',
  usage: 'antitraba',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.antitraba*. Implementación en progreso.`)
  }
}
