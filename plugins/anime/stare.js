import config from '../../config.js'

export default {
  name: 'stare',
  alias: [],
  category: 'anime',
  desc: 'Comando stare',
  usage: 'stare',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.stare*. Implementación en progreso.`)
  }
}
