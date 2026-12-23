import config from '../../config.js'

export default {
  name: 'reglas',
  alias: [],
  category: 'group',
  desc: 'Comando reglas',
  usage: 'reglas',
  cooldown: 2,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.reglas* disponible. Implementación en progreso.`)
  }
}
