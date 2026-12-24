import config from '../../config.js'

export default {
  name: 'listprem',
  alias: ['listpremium', 'premlist', 'prems'],
  category: 'main',
  desc: 'Muestra los usuarios premium del bot',
  usage: 'listprem',
  cooldown: 5,
  async run(m) {
    const premiums = (config.premiums || []).map((value) => String(value).replace(/\D/g, ''))
    if (!premiums.length) {
      return m.reply(`💎 *PREMIUM*\\n\\n♊ Aún no hay usuarios premium en ${config.botName}. ¡Sé el primero! 🐦‍⬛`)
    }
    const lines = premiums.map((number) => `▢ +${number}`)
    return m.reply(
      [
        `💎 *PREMIUM · ${config.botName}*`,
        '',
        ...lines,
        '',
        `♊ Total: ${premiums.length} usuario${premiums.length === 1 ? '' : 's'} premium`,
        '',
        `— ${config.botName} 🐦‍⬛`
      ].join('\\n')
    )
  }
}