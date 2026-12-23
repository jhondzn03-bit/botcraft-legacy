import config from '../../config.js'

export default {
  name: 'tinyurl',
  alias: [],
  category: 'herramientas',
  desc: 'Comando tinyurl',
  usage: 'tinyurl',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.tinyurl*. Implementación en progreso.`)
  }
}
