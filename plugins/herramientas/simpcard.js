import config from '../../config.js'

export default {
  name: 'simpcard',
  alias: [],
  category: 'herramientas',
  desc: 'Comando simpcard',
  usage: 'simpcard',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.simpcard*. Implementación en progreso.`)
  }
}
