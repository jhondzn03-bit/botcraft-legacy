import config from '../../config.js'

export default {
  name: 'mention',
  alias: [],
  category: 'herramientas',
  desc: 'Comando mention',
  usage: 'mention',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.mention*. Implementación en progreso.`)
  }
}
