import config from '../../config.js'

export default {
  name: 'ofuscar',
  alias: [],
  category: 'herramientas',
  desc: 'Comando ofuscar',
  usage: 'ofuscar',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.ofuscar*. Implementación en progreso.`)
  }
}
