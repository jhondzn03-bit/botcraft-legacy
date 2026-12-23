import config from '../../config.js'

export default {
  name: 'spit',
  alias: [],
  category: 'anime',
  desc: 'Comando spit',
  usage: 'spit',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.spit*. Implementación en progreso.`)
  }
}
