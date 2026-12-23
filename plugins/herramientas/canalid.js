import config from '../../config.js'

export default {
  name: 'canalid',
  alias: [],
  category: 'herramientas',
  desc: 'Comando canalid',
  usage: 'canalid',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.canalid* disponible. Implementación en progreso.`)
  }
}
