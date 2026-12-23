import config from '../../config.js'

export default {
  name: 'difusiongrupos',
  alias: [],
  category: 'owner',
  desc: 'Comando difusiongrupos',
  usage: 'difusiongrupos',
  cooldown: 2,
  owner: true,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.difusiongrupos* disponible. Implementación en progreso.`)
  }
}
