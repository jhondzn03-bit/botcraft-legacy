import config from '../../config.js'

export default {
  name: 'replugin',
  alias: [],
  category: 'owner',
  desc: 'Comando replugin',
  usage: 'replugin',
  cooldown: 2,
  owner: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.replugin* disponible. Implementación en progreso.`)
  }
}
