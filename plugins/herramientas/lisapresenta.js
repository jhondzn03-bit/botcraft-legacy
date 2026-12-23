import config from '../../config.js'

export default {
  name: 'lisapresenta',
  alias: [],
  category: 'herramientas',
  desc: 'Comando lisapresenta',
  usage: 'lisapresenta',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.lisapresenta*. Implementación en progreso.`)
  }
}
