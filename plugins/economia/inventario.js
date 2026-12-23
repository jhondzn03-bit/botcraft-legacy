import config from '../../config.js'

export default {
  name: 'inventario',
  alias: [],
  category: 'economia',
  desc: 'Comando inventario',
  usage: 'inventario',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.inventario*. Implementación en progreso.`)
  }
}
