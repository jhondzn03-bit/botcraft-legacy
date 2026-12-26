import { pauseSub } from '../../lib/subbots.js'

export default {
  name: 'subpausa',
  alias: ['subpause', 'subresume'],
  category: 'subbots',
  owner: true,
  desc: 'Activa o pausa un subbot: .subpausa número on|off (on = responde, off = pausado)',
  usage: 'subpausa 50312345678 on',
  cooldown: 3,
  async run(m, { text }) {
    const [num, state] = String(text || '').trim().split(/\s+/)
    if (!num || !state) return m.reply('Uso: *.subpausa 50312345678 on* (activo) o *off* (pausado)')
    // "off" pausa y "on" reactiva (igual que los demás interruptores del bot).
    // Se aceptan también pausar/pause como sinónimos de pausar.
    const paused = /^(off|pausar|pause|no)$/i.test(state)
    try {
      const res = await pauseSub(num, paused)
      return m.reply(
        paused
          ? `⏸️ Subbot *+${res.number}* pausado: no responde hasta que uses *.subpausa ${res.number} on*`
          : `▶️ Subbot *+${res.number}* activo de nuevo y respondiendo.`
      )
    } catch (error) {
      return m.reply(`⚠️ ${String(error.message || error).slice(0, 150)}`)
    }
  }
}
