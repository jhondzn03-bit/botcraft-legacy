import config from '../../config.js'

export default {
  name: 'topinfieles',
  alias: [],
  category: 'fun',
  desc: 'Comando topinfieles',
  usage: 'topinfieles',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.topinfieles* disponible. Implementación en progreso.`)
  }
}
