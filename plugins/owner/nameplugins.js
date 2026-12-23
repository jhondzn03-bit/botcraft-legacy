import config from '../../config.js'

export default {
  name: 'nameplugins',
  alias: [],
  category: 'owner',
  desc: 'Comando nameplugins',
  usage: 'nameplugins',
  cooldown: 2,
  owner: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.nameplugins* disponible. Implementación en progreso.`)
  }
}
