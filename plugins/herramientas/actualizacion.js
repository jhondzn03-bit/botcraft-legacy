import config from '../../config.js'

export default {
  name: 'actualizacion',
  alias: [],
  category: 'herramientas',
  desc: 'Comando actualizacion',
  usage: 'actualizacion',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.actualizacion* disponible. Implementación en progreso.`)
  }
}
