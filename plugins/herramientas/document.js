import config from '../../config.js'

export default {
  name: 'document',
  alias: [],
  category: 'herramientas',
  desc: 'Comando document',
  usage: 'document',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.document*. Implementación en progreso.`)
  }
}
