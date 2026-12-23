import config from '../../config.js'

export default {
  name: 'vcard',
  alias: [],
  category: 'herramientas',
  desc: 'Comando vcard',
  usage: 'vcard',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.vcard*. Implementación en progreso.`)
  }
}
