import config from '../../config.js'

export default {
  name: 'namegp',
  alias: [],
  category: 'group',
  desc: 'Comando namegp',
  usage: 'namegp',
  cooldown: 2,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.namegp* disponible. Implementación en progreso.`)
  }
}
