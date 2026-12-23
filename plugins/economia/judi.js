import config from '../../config.js'

export default {
  name: 'judi',
  alias: [],
  category: 'economia',
  desc: 'Comando judi',
  usage: 'judi',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.judi*. Implementación en progreso.`)
  }
}
