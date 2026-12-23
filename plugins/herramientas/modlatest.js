import config from '../../config.js'

export default {
  name: 'modlatest',
  alias: [],
  category: 'herramientas',
  desc: 'Comando modlatest',
  usage: 'modlatest',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.modlatest*. Implementación en progreso.`)
  }
}
