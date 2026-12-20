const SITES = [
  ['sms24.me', 'https://sms24.me/en'],
  ['receive-smss.com', 'https://receive-smss.com'],
  ['smsreceivefree.com', 'https://smsreceivefree.com'],
  ['quackr.io', 'https://quackr.io'],
  ['temp-number.com', 'https://temp-number.com']
]

const SOURCE = 'https://www.smspinverify.com/free-number?number='
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'

const decode = (value) =>
  String(value || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()

/** Devuelve los SMS recientes publicados para un número. */
export const fetchMessages = async (number) => {
  const digits = String(number || '').replace(/\D/g, '')
  const response = await fetch(`${SOURCE}${digits}`, {
    headers: { 'user-agent': UA, accept: 'text/html' },
    signal: AbortSignal.timeout(15000)
  })
  if (!response.ok) throw new Error(`El sitio respondió ${response.status}`)
  const html = await response.text()
  const title = decode((html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '')
  const pattern =
    /<div class="fn-msg-card"><div class="fn-msg-body">([\s\S]*?)<\/div><div class="fn-msg-from">([\s\S]*?)<\/div><div class="fn-msg-time">([\s\S]*?)<\/div><\/div>/g
  const messages = []
  let match
  while ((match = pattern.exec(html))) {
    messages.push({
      body: decode(match[1]),
      from: decode(match[2]).replace(/^From:\s*/i, ''),
      time: decode(match[3])
    })
  }
  return { title, messages }
}

/** Saca los códigos probables (4 a 8 dígitos) de un SMS. */
export const extractCodes = (text) => {
  const found = String(text || '').match(/\b(?:[A-Za-z]-)?\d{4,8}\b/g) || []
  return [...new Set(found.map((code) => code.replace(/[A-Za-z]-/, '')))].slice(0, 3)
}

export default {
  name: 'numerovirtual',
  alias: ['numvirtual', 'numerostemporal', 'tempmail'],
  category: 'extras',
  desc: 'Muestra los SMS y códigos de un número virtual',
  usage: 'numerovirtual <número>',
  cooldown: 5,
  async run(m, ctx = {}) {
    const raw = (Array.isArray(ctx.args) ? ctx.args.join(' ') : ctx.text || '').trim()
    const digits = raw.replace(/\D/g, '')
    if (!digits) {
      const lines = SITES.map(([name, url], i) => `│˚.${i + 1}. *${name}*\n│˚.   ${url}`)
      return m.reply(
        [
          '╭─ ୨୧ 𝐄𝐱𝐭𝐫𝐚𝐬 ‹𝟹  ─ ─ ╮',
          '│˚.📱 Números virtuales gratis',
          ...lines,
          '╰─ ─ ─ ─ ─ ─ ─ ─ ୨୧ ─ ─ ╯',
          '',
          '💡 Escribe *.numerovirtual <número>* con el número de una de esas webs',
          '   (con código de país, sin + ni espacios) y te muestro sus SMS y códigos.',
          '',
          '⚠️ No uses estos números para cuentas importantes: son públicos.'
        ].join('\n')
      )
    }
    if (digits.length < 6) return m.reply('❌ Escribe el número completo con código de país. Ejemplo: .numerovirtual 15055429026')

    await m.reply('⏳ Buscando SMS del número...')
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
            '💡 Espera a que llegue el SMS y vuelve a intentar.',
            '🌐 Lista de números: https://www.smspinverify.com/free-number'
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
          '💡 Prueba de nuevo en unos segundos o revisa que el número esté en https://www.smspinverify.com/free-number'
        ].join('\n')
      )
    }
  }
}
