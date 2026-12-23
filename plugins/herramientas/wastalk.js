import config from '../../config.js'

export default {
  name: 'wastalk',
  alias: [],
  category: 'herramientas',
  desc: 'Comando wastalk',
  usage: 'wastalk',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.wastalk*. Implementación en progreso.`)
  }
}
