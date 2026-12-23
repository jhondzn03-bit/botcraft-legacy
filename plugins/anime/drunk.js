import config from '../../config.js'

export default {
  name: 'drunk',
  alias: [],
  category: 'anime',
  desc: 'Comando drunk',
  usage: 'drunk',
  cooldown: 2,
  async run(m) {
    await m.reply(`🧽 *${config.headerEmoji} ${config.botName}*\n\nComando *.drunk*. Implementación en progreso.`)
  }
}
