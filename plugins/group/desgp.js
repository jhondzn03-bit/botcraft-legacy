import config from '../../config.js'

export default {
  name: 'desgp',
  alias: [],
  category: 'group',
  desc: 'Comando desgp',
  usage: 'desgp',
  cooldown: 2,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.desgp* disponible. Implementación en progreso.`)
  }
}
