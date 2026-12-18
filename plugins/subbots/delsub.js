import { removeSub } from '../../lib/subbots.js'
import { targetNumber } from '../../lib/functions.js'

export default {
  name: 'delsub',
  alias: ['subdel', 'delsubbot'],
  category: 'subbots',
  owner: true,
  desc: 'Quita un subbot y cierra su sesión: .delsub 50312345678',
  usage: 'delsub 50312345678',
  cooldown: 3,
  async run(m, { text, metadata }) {
    const target = targetNumber(m, text, metadata)
    if (!target) return m.reply('Uso: *.delsub 50312345678*')
    try {
      const number = await removeSub(target)
      return m.reply(`🗑️ Subbot *+${number}* quitado y cerrada su sesión.`)
    } catch (error) {
      return m.reply(`⚠️ ${String(error.message || error).slice(0, 150)}`)
    }
  }
}
