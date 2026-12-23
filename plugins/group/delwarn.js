import config from '../../config.js'

export default {
  name: 'delwarn',
  alias: [],
  category: 'group',
  desc: 'Comando delwarn',
  usage: 'delwarn',
  cooldown: 2,
  group: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.delwarn* disponible. Implementación en progreso.`)
  }
}
