import config from '../../config.js'
import { getBuffer } from '../../lib/functions.js'
import { toVoiceNote } from '../../lib/sticker.js'

export default {
  name: 'tts',
  alias: ['voz', 'decir'],
  category: 'herramientas',
  desc: 'Convierte un texto en una nota de voz',
  usage: 'tts <texto> | tts en hello world',
  cooldown: 8,
  async run(m, { text, conn }) {
    if (!text) return m.reply('🔊 Escribe el texto que quieres escuchar.\nEjemplo: *#tts hola, soy BOTCRAFT LEGACY*')
    const [possibleLang, ...rest] = text.split(/\s+/)
    const hasLang = /^[a-z]{2}$/.test(possibleLang) && rest.length
    const lang = hasLang ? possibleLang : 'es'
    const message = (hasLang ? rest.join(' ') : text).slice(0, 200)

    await m.reply(config.messages.wait)
    const url =
      'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob' +
      `&tl=${encodeURIComponent(lang)}&q=${encodeURIComponent(message)}`
    const mp3 = await getBuffer(url, { timeout: 30000 })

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
