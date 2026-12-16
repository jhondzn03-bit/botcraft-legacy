import { removeSub } from '../../lib/subbots.js'

export default {
  name: 'delsub',
  alias: ['subdel', 'delsubbot'],
  category: 'subbots',
  desc: 'Quita un subbot y cierra su sesión: .delsub 50312345678',
  usage: 'delsub 50312345678',
  cooldown: 3,
  async run(m, { text }) {
    if (!text) return m.reply('Uso: *.delsub 50312345678*')
    try {
      const number = await removeSub(text)
      return m.reply(`🗑️ Subbot *+${number}* quitado y cerrada su sesión.`)
    } catch (error) {
      return m.reply(`⚠️ ${String(error.message || error).slice(0, 150)}`)
    }
  }
}
