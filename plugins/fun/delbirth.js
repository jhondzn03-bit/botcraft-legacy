import config from '../../config.js'

export default {
  name: 'delbirth',
  alias: [],
  category: 'fun',
  desc: 'Comando delbirth',
  usage: 'delbirth',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.delbirth* disponible. Implementación en progreso.`)
  }
}
