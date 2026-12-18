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

    let translated = ''
    let source = 'auto'

    // 1) Google Translate público (sin clave).
    try {
      const url =
        'https://translate.googleapis.com/translate_a/single?client=gtx&dt=t' +
        `&sl=auto&tl=${encodeURIComponent(target)}&q=${encodeURIComponent(query)}`
      const data = await getJson(url, { timeout: 20000 })
      translated = (data?.[0] || []).map((part) => part?.[0] || '').join('').trim()
      source = data?.[2] || 'auto'
    } catch {
      translated = ''
    }

    // 2) Respaldo gratuito sin clave: MyMemory.
    if (!translated) {
      try {
        const data = await getJson(
          'https://api.mymemory.translated.net/get' +
            `?q=${encodeURIComponent(query)}&langpair=${encodeURIComponent(`autodetect|${target}`)}`,
          { timeout: 20000 }
        )
        translated = String(data?.responseData?.translatedText || '').trim()
        source = data?.responseData?.detectedLanguage || 'auto'
      } catch {
        translated = ''
      }
    }

    if (!translated) throw new Error('El servicio de traducción no respondió. Intenta de nuevo en unos segundos.')

    return m.reply(`🌐 *Traducción* (${source} → ${target})\n\n${translated}`)
  }
}
