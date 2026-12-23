import config from '../../config.js'

export default {
  name: 'cekreso',
  alias: [],
  category: 'herramientas',
  desc: 'Comando cekreso',
  usage: 'cekreso',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.cekreso*. Implementación en progreso.`)
  }
}
