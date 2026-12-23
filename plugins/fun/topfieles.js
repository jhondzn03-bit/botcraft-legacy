import config from '../../config.js'

export default {
  name: 'topfieles',
  alias: [],
  category: 'fun',
  desc: 'Comando topfieles',
  usage: 'topfieles',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.topfieles* disponible. Implementación en progreso.`)
  }
}
