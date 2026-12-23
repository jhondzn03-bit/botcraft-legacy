import config from '../../config.js'

export default {
  name: 'gruposofc',
  alias: [],
  category: 'main',
  desc: 'Comando gruposofc',
  usage: 'gruposofc',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.gruposofc*. Implementación en progreso.`)
  }
}
