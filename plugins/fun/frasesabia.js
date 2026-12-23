import config from '../../config.js'

export default {
  name: 'frasesabia',
  alias: [],
  category: 'fun',
  desc: 'Comando frasesabia',
  usage: 'frasesabia',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.frasesabia*. Implementación en progreso.`)
  }
}
