import { listSubs } from '../../lib/subbots.js'

export default {
  name: 'subbots',
  alias: ['bots', 'subbotlist', 'sublist', 'subs'],
  category: 'subbots',
  owner: true,
  desc: 'Lista todos los subbots y su estado',
  usage: 'subbots',
  cooldown: 2,
  async run(m) {
    const list = listSubs()
    if (!list.length) {
      return m.reply(
        '🤖 *SUBBOTS (0)*\n\nNo hay subbots vinculados.\n\n' +
          '👉 Genera un código con *.code 50312345678*'
      )
    }
    const lines = list.map((s, i) => {
      const icon = s.paused ? '⏸️' : s.connected ? '🟢' : s.code ? '🟡' : '🔴'
      const parts = [
        `*${i + 1}.* +${s.number}${s.name ? ` — ${s.name}` : ''}`,
        `${icon} ${s.paused ? 'pausado' : s.status}`
      ]
      if (s.connected && s.paused) parts.push('⏸️ conectado pero PAUSADO: activa con *.subpausa número off*')
      else if (s.connected) parts.push('✅ conectado y respondiendo')
      if (s.code) parts.push(`🔑 Código: *${s.code}*`)
      return parts.join('\n▸ ')
    })
    const online = list.filter((s) => s.connected).length
    return m.reply(
      `🤖 *SUBBOTS (${list.length})* — 🟢 ${online} en línea\n\n${lines.join('\n\n')}\n\n` +
        '👉 *.subinfo número* · *.code número* · *.delsub número*'
    )
  }
}
