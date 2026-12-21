import {
  SITES,
  SOURCE,
  extractCodes,
  fetchMessages,
  getFreeNumbers,
  assignEmojis,
  createBoard,
  watchNumber
} from '../../lib/numerovirtual.js'

export { fetchMessages, extractCodes }

const fallbackList = () =>
  SITES.map(([name, url], i) => `│˚.${i + 1}. *${name}*\n│˚.   ${url}`).join('\n')

export default {
  name: 'numerovirtual',
  alias: ['numvirtual', 'numerostemporal', 'tempmail'],
  category: 'extras',
  desc: 'Muestra números virtuales activos (con SMS recientes) por reacción, o los SMS de un número',
  usage: 'numerovirtual [número]',
  cooldown: 5,
  async run(m, ctx = {}) {
    const raw = (Array.isArray(ctx.args) ? ctx.args.join(' ') : ctx.text || '').trim()
    const digits = raw.replace(/\D/g, '')

    if (!digits) {
      await m.reply('⏳ Buscando números activos con SMS recientes...')
      let numbers = []
      try {
        numbers = await getFreeNumbers({ limit: 8 })
      } catch (error) {
        return m.reply(
          [
            '❌ No pude leer la lista de números libres.',
            `Motivo: ${error?.message || 'sin respuesta'}`,
            '',
            '🌐 Páginas alternativas de números temporales:',
            fallbackList()
          ].join('\n')
        )
      }
      if (!numbers.length) {
        return m.reply(
          [
            '╭─ ୨୧ 𝐍ú𝐦𝐞𝐫𝐨𝐬 𝐥𝐢𝐛𝐫𝐞𝐬 ‹𝟹  ─ ─ ╮',
            '│˚.📭 No hay números sin SMS pedidos en este momento.',
            '╰─ ─ ─ ─ ─ ─ ─ ─ ୨୧ ─ ─ ╯',
            '',
            '💡 Todos los números publicados ya tienen mensajes.',
            '⏳ Espera 1 o 2 minutos y vuelve a escribir *.numerovirtual*.',
            '📖 También puedes leer un número con *.numerovirtual <número>*.'
          ].join('\n')
        )
      }
      const withEmoji = assignEmojis(numbers)
      const lines = withEmoji.map(
        (item, i) =>
          `│˚.${i + 1}. ${item.emoji} ${item.flag} *${item.pretty}*`
      )
      const text = [
        '╭─ ୨୧ 𝐍ú𝐦𝐞𝐫𝐨𝐬 𝐚𝐜𝐭𝐢𝐯𝐨𝐬 ‹𝟹  ─ ─ ╮',
        '│˚.📱 Números que recibieron SMS hace poco',
        ...lines,
        '╰─ ─ ─ ─ ─ ─ ─ ─ ୨୧ ─ ─ ╯',
        '',
        '👉 Reacciona con el emoji de un número para recibirlo.',
        '✅ El bot marca ✅ cuando alguien lo usa.',
        '📩 Pide tu SMS con ese número y el bot te avisa',
        '   cuando llegue el código.',
        '',
        '⚠️ Los SMS son públicos: no los uses para cuentas importantes.'
      ].join('\n')
      const sent = await m.reply(text)
      const key = sent?.key || null
      if (key?.id) createBoard(key, withEmoji)
      return sent
    }

    if (digits.length < 6) {
      return m.reply('❌ Escribe el número completo con código de país. Ejemplo: .numerovirtual 15055429026')
    }

    await m.reply('⏳ Buscando SMS del número...')
    const mention = m.sender ? [m.sender] : []
    const watching = watchNumber({ conn: ctx.conn, chat: m.chat, digits, mention })
    try {
      const { title, messages } = await fetchMessages(digits)
      if (!messages.length) {
        return m.reply(
          [
            '╭─ ୨୧ 𝐒𝐌𝐒 ‹𝟹  ─ ─ ╮',
            `│˚.📱 Número: *${digits}*`,
            '│˚.📭 Sin SMS recientes en ese número.',
            '╰─ ─ ─ ─ ─ ─ ─ ─ ୨୧ ─ ─ ╯',
            '',
            watching
              ? '👀 El bot vigila este número 5 minutos.'
              : '💡 Espera a que llegue el SMS y vuelve a intentar.',
            watching
              ? '📩 Pide el código ahora y te aviso en cuanto llegue.'
              : '💡 Vuelve a intentar en unos segundos.',
            `🌐 ${SOURCE}${digits}`
          ].join('\n')
        )
      }
      const recent = messages.slice(0, 5)
      const lines = []
      recent.forEach((msg, i) => {
        const codes = extractCodes(msg.body)
        lines.push(`│˚.${i + 1}. 👤 *${msg.from || 'Desconocido'}*${msg.time ? ` · ${msg.time}` : ''}`)
        lines.push(`│˚.   ${msg.body.slice(0, 180)}`)
        if (codes.length) lines.push(`│˚.   🔑 Código: *${codes.join(' · ')}*`)
      })
      return m.reply(
        [
          '╭─ ୨୧ 𝐒𝐌𝐒 ‹𝟹  ─ ─ ╮',
          `│˚.📱 Número: *${digits}*`,
          title ? `│˚.🌐 ${title.slice(0, 70)}` : null,
          ...lines,
          '╰─ ─ ─ ─ ─ ─ ─ ─ ୨୧ ─ ─ ╯',
          '',
          '⚠️ Los SMS son públicos: no uses el número para cuentas importantes.'
        ]
          .filter(Boolean)
          .join('\n')
      )
    } catch (error) {
      return m.reply(
        [
          '❌ No pude leer los SMS de ese número.',
          `Motivo: ${error?.message || 'sin respuesta'}`,
          `💡 Prueba de nuevo en unos segundos o revisa que el número esté en ${SOURCE.replace('?number=', '')}`
        ].join('\n')
      )
    }
  }
}
