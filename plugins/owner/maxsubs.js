import config from '../../config.js'

export default {
  name: 'maxsubs',
  alias: [],
  category: 'owner',
  desc: 'Comando maxsubs',
  usage: 'maxsubs',
  cooldown: 2,
  owner: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.maxsubs* disponible. Implementación en progreso.`)
  }
}
