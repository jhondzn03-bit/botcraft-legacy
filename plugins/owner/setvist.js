import config from '../../config.js'

export default {
  name: 'setvist',
  alias: [],
  category: 'owner',
  desc: 'Comando setvist',
  usage: 'setvist',
  cooldown: 2,
  owner: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.setvist* disponible. Implementación en progreso.`)
  }
}
