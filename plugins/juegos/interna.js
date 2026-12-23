import config from '../../config.js'

export default {
  name: 'interna',
  alias: [],
  category: 'juegos',
  desc: 'Comando interna',
  usage: 'interna',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.interna* disponible. Implementación en progreso.`)
  }
}
