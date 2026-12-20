import { fetchMessages, extractCodes, SOURCE } from '../../lib/numerovirtual.js'

export default {
  name: 'ultimocodigo',
  alias: ['codigosms', 'ultimosms', 'smscode'],
  category: 'extras',
  desc: 'Muestra el último código SMS que llegó a un número virtual',
  usage: 'ultimocodigo <número>',
  cooldown: 5,
  async run(m, ctx = {}) {
    const raw = (Array.isArray(ctx.args) ? ctx.args.join(' ') : ctx.text || '').trim()
    const digits = raw.replace(/\D/g, '')
    if (digits.length < 6) {
      return m.reply(
        '✏️ Escribe el número completo. Ejemplo:\n*.ultimocodigo 15055429026*\n💡 Escribe *.numerovirtual* para ver números libres.'
      )
    }

    await m.reply('⏳ Buscando el último código...')
    try {
      const { messages } = await fetchMessages(digits)
      if (!messages.length) {
        return m.reply(
          [
            '╭─ ୨୧ 𝐔𝐥𝐭𝐢𝐦𝐨 𝐜𝐨𝐝𝐢𝐠𝐨 ‹𝟹  ─ ─ ╮',
            `│˚.📱 Número: *${digits}*`,
            '│˚.📭 Todavía no llega ningún SMS a ese número.',
            '╰─ ─ ─ ─ ─ ─ ─ ─ ୨୧ ─ ─ ╯',
            '',
            '📩 Pide tu código con ese número y vuelve a intentar.',
            `🌐 ${SOURCE}${digits}`
          ].join('\n')
        )
      }
      const msg = messages[0]
      const codes = extractCodes(msg.body)
      return m.reply(
        [
          '╭─ ୨୧ 𝐔𝐥𝐭𝐢𝐦𝐨 𝐜𝐨𝐝𝐢𝐠𝐨 ‹𝟹  ─ ─ ╮',
          `│˚.📱 Número: *${digits}*`,
          codes.length ? `│˚.🔑 Código: *${codes.join(' · ')}*` : '│˚.🔑 Código: no se encontró (mira el SMS abajo)',
          `│˚.👤 De: *${msg.from || 'Desconocido'}*${msg.time ? ` · ${msg.time}` : ''}`,
          `│˚.💬 ${msg.body.slice(0, 180)}`,
          '╰─ ─ ─ ─ ─ ─ ─ ─ ୨୧ ─ ─ ╯',
          '',
          '⚠️ Los SMS son públicos: no los uses para cuentas importantes.'
        ].join('\n')
      )
    } catch (error) {
      return m.reply(
        [
          '❌ No pude leer los SMS de ese número.',
          `Motivo: ${error?.message || 'sin respuesta'}`,
          `💡 Revisa que el número esté en ${SOURCE.replace('?number=', '')}`
        ].join('\n')
      )
    }
  }
}
