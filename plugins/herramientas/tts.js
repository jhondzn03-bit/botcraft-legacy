import config from '../../config.js'
import { getBuffer } from '../../lib/functions.js'
import { toVoiceNote } from '../../lib/sticker.js'

const ttsUrls = (lang, message) => {
  const query = `&tl=${encodeURIComponent(lang)}&q=${encodeURIComponent(message)}`
  return [
    `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob${query}`,
    `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob${query}`
  ]
}

export default {
  name: 'tts',
  alias: ['voz', 'decir'],
  category: 'herramientas',
  desc: 'Convierte un texto en una nota de voz',
  usage: 'tts <texto> | tts en hello world',
  cooldown: 8,
  async run(m, { text, conn }) {
    if (!text) return m.reply('🔊 Escribe el texto que quieres escuchar.\nEjemplo: *#tts hola, soy CUERVO GÉMINIS BOT 🌑 de Cuervo Géminis*')
    const [possibleLang, ...rest] = text.split(/\s+/)
    const hasLang = /^[a-z]{2}$/.test(possibleLang) && rest.length
    const lang = hasLang ? possibleLang : 'es'
    const message = (hasLang ? rest.join(' ') : text).slice(0, 200)

    await m.reply(config.messages.wait)

    let mp3 = null
    for (const url of ttsUrls(lang, message)) {
      try {
        const buffer = await getBuffer(url, {
          timeout: 30000,
          headers: { referer: 'https://translate.google.com/' }
        })
        if (buffer.length > 500) {
          mp3 = buffer
          break
        }
      } catch {
        mp3 = null
      }
    }
    if (!mp3) throw new Error('No pude generar el audio en este momento. Intenta de nuevo en unos segundos.')

    let audio = mp3
    try {
      audio = await toVoiceNote(mp3)
    } catch {
      audio = mp3
    }

    await conn.sendMessage(
      m.chat,
      { audio, mimetype: 'audio/ogg; codecs=opus', ptt: true },
      { quoted: m.raw }
    )
  }
}
