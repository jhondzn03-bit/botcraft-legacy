import config from '../../config.js'

export default {
  name: 'ge',
  alias: [],
  category: 'herramientas',
  desc: 'Comando ge',
  usage: 'ge',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.ge* disponible. Implementación en progreso.`)
  }
}
