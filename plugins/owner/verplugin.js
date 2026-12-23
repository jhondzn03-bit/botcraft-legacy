import config from '../../config.js'

export default {
  name: 'verplugin',
  alias: [],
  category: 'owner',
  desc: 'Comando verplugin',
  usage: 'verplugin',
  cooldown: 2,
  owner: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.verplugin* disponible. Implementación en progreso.`)
  }
}
