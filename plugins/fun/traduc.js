import config from '../../config.js'

export default {
  name: 'traduc',
  alias: [],
  category: 'fun',
  desc: 'Comando traduc',
  usage: 'traduc',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.traduc* disponible. Implementación en progreso.`)
  }
}
