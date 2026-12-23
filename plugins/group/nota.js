import config from '../../config.js'

export default {
  name: 'nota',
  alias: [],
  category: 'group',
  desc: 'Comando nota',
  usage: 'nota',
  cooldown: 2,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.nota* disponible. Implementación en progreso.`)
  }
}
