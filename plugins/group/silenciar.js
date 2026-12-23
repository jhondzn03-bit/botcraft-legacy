import config from '../../config.js'

export default {
  name: 'silenciar',
  alias: [],
  category: 'group',
  desc: 'Comando silenciar',
  usage: 'silenciar',
  cooldown: 2,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.silenciar* disponible. Implementación en progreso.`)
  }
}
