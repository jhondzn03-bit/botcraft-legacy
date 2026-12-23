import config from '../../config.js'

export default {
  name: 'deleteplugin',
  alias: [],
  category: 'owner',
  desc: 'Comando deleteplugin',
  usage: 'deleteplugin',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.deleteplugin*. Implementación en progreso.`)
  }
}
