import { getJson } from '../../lib/functions.js'

export default {
  name: 'translate',
  alias: ['traducir', 'tr'],
  category: 'herramientas',
  desc: 'Traduce un texto a otro idioma',
  usage: 'translate <idioma> <texto>  (ej: translate en hola mundo)',
  cooldown: 5,
  async run(m, { text }) {
    if (!text) return m.reply('🌐 Escribe el idioma y el texto.\nEjemplo: *#translate en hola mundo*')
    const [possibleLang, ...rest] = text.split(/\s+/)
    const hasLang = /^[a-z]{2}(-[A-Z]{2})?$/.test(possibleLang) && rest.length
    const target = hasLang ? possibleLang : 'es'
    const query = hasLang ? rest.join(' ') : text

    const url =
      'https://translate.googleapis.com/translate_a/single?client=gtx&dt=t' +
      `&sl=auto&tl=${encodeURIComponent(target)}&q=${encodeURIComponent(query)}`
    const data = await getJson(url, { timeout: 20000 })
    const translated = (data?.[0] || []).map((part) => part?.[0] || '').join('').trim()
    if (!translated) throw new Error('El servicio de traducción no devolvió texto.')

    return m.reply(`🌐 *Traducción* (${data?.[2] || 'auto'} → ${target})\n\n${translated}`)
  }
}
