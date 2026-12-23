import config from '../../config.js'

export default {
  name: 'photogp',
  alias: [],
  category: 'group',
  desc: 'Comando photogp',
  usage: 'photogp',
  cooldown: 2,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.photogp* disponible. Implementación en progreso.`)
  }
}
