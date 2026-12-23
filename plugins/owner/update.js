import config from '../../config.js'

export default {
  name: 'update',
  alias: [],
  category: 'owner',
  desc: 'Comando update',
  usage: 'update',
  cooldown: 2,
  owner: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.update* disponible. Implementación en progreso.`)
  }
}
