import config from '../../config.js'

export default {
  name: 'topfeos',
  alias: [],
  category: 'fun',
  desc: 'Comando topfeos',
  usage: 'topfeos',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.topfeos* disponible. Implementación en progreso.`)
  }
}
