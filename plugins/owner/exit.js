import config from '../../config.js'

export default {
  name: 'exit',
  alias: [],
  category: 'owner',
  desc: 'Comando exit',
  usage: 'exit',
  cooldown: 2,
  owner: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.exit* disponible. Implementación en progreso.`)
  }
}
