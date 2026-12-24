export default {
  name: 'climatizacion',
  alias: ['clima2'],
  category: 'herramientas',
  desc: 'Muestra el clima de una ciudad',
  usage: 'climatizacion <ciudad>',
  cooldown: 2,
  async run(m, { text, config }) {
    if (!text) return m.reply('Escribe una ciudad. Ejemplo: .climatizacion Madrid')
    await m.reply(`🌑 *${config.headerEmoji} ${config.botName}*\n\nClima de: ${text}`)
  }
}
