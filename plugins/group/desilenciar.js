import config from '../../config.js'

export default {
  name: 'desilenciar',
  alias: [],
  category: 'group',
  desc: 'Comando desilenciar',
  usage: 'desilenciar',
  cooldown: 2,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.desilenciar* disponible. Implementación en progreso.`)
  }
}
