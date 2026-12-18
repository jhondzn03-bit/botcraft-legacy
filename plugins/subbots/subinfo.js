import { subInfo } from '../../lib/subbots.js'

export default {
  name: 'subinfo',
  alias: ['subestado'],
  category: 'subbots',
  owner: true,
  desc: 'Información de un subbot: .subinfo 50312345678',
  usage: 'subinfo 50312345678',
  cooldown: 2,
  async run(m, { text }) {
    if (!text) return m.reply('Uso: *.subinfo 50312345678*')
    try {
      const s = subInfo(text)
      if (!s) return m.reply('⚠️ Ese número no está vinculado como subbot.')
      const lines = [
        `🤖 *Subbot +${s.number}*`,
        s.name ? `🏷️ Nombre: *${s.name}*` : null,
        `${s.connected ? '🟢' : '🔴'} Estado: ${s.paused ? 'pausado' : s.status}`,
        s.code ? `🔑 Código pendiente: *${s.code}*` : null,
        s.waiting ? '⏳ Esperando que escribas el código en el celular' : null
      ].filter(Boolean)
      return m.reply(lines.join('\n'))
    } catch (error) {
      return m.reply(`⚠️ ${String(error.message || error).slice(0, 150)}`)
    }
  }
}
