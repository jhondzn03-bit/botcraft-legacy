import config from '../../config.js'

export default {
  name: 'setprefixbot',
  alias: [],
  category: 'subbots',
  desc: 'Comando setprefixbot',
  usage: 'setprefixbot',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.setprefixbot*. Implementación en progreso.`)
  }
}
