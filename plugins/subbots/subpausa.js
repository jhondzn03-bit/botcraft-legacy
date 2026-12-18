import { pauseSub } from '../../lib/subbots.js'

export default {
  name: 'subpausa',
  alias: ['subpause', 'subresume'],
  category: 'subbots',
  owner: true,
  desc: 'Pausa o reanuda un subbot: .subpausa número on|off',
  usage: 'subpausa 50312345678 on',
  cooldown: 3,
  async run(m, { text }) {
    const [num, state] = String(text || '').trim().split(/\s+/)
    if (!num || !state) return m.reply('Uso: *.subpausa 50312345678 on* (o *off*)')
    const paused = /^(on|pausar|pause|si|sí)$/i.test(state)
    try {
      const res = await pauseSub(num, paused)
      return m.reply(
        paused
          ? `⏸️ Subbot *+${res.number}* pausado.`
          : `▶️ Subbot *+${res.number}* activo de nuevo.`
      )
    } catch (error) {
      return m.reply(`⚠️ ${String(error.message || error).slice(0, 150)}`)
    }
  }
}
