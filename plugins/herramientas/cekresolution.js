import config from '../../config.js'

export default {
  name: 'cekresolution',
  alias: [],
  category: 'herramientas',
  desc: 'Comando cekresolution',
  usage: 'cekresolution',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.cekresolution*. Implementación en progreso.`)
  }
}
