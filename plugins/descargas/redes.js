import config from '../../config.js'
import { firstUrl, formatBytes } from '../../lib/functions.js'
import { toMp3, toVoiceNote } from '../../lib/sticker.js'

const INSTANCES = [
  'https://api.cobalt.tools/',
  'https://co.wuk.sh/',
  'https://cobalt-api.kwiatekmiki.com/'
]

const PLATFORMS = {
  fb: /facebook\.com|fb\.watch|fb\.me/i,
  tw: /twitter\.com|x\.com/i,
  tt: /tiktok\.com/i,
  ig: /instagram\.com/i
}

const detect = (command = '') => {
  if (command.startsWith('fb')) return 'fb'
  if (command.startsWith('tw')) return 'tw'
  if (command.startsWith('tt')) return 'tt'
  if (command.startsWith('ig')) return 'ig'
  return ''
}

/** Pide el archivo a instancias públicas de Cobalt (sin clave). */
export const resolveLink = async (url, audio) => {
  for (const base of INSTANCES) {
    try {
      const response = await fetch(base.replace(/\/?$/, '/'), {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({
          url,
          isAudioOnly: audio,
          aFormat: 'mp3',
          filenameStyle: 'basic'
        }),
        signal: AbortSignal.timeout(20000)
      })
      if (!response.ok) continue
      const data = await response.json()
      const target =
        data.url || data.audio || (Array.isArray(data.picker) ? data.picker[0]?.url : '') || ''
      if (target) return { url: target, title: data.title || data.filename || 'video' }
    } catch {
      /* se prueba la siguiente instancia */
    }
  }
  throw new Error('No pude descargar el archivo. Prueba con otro enlace o más tarde.')
}

export default {
  name: 'fb',
  alias: [
    'fbaudio',
    'fbnotadevoz',
    'tw',
    'twaudio',
    'twnotadevoz',
    'ttaudio',
    'ttnotadevoz',
    'ig',
    'igaudio',
    'ignotadevoz',
    'ytnotadevoz'
  ],
  category: 'descargas',
  desc: 'Descarga videos o audios de Facebook, Twitter/X, TikTok e Instagram',
  usage: 'fb <enlace> | tw <enlace> | ig <enlace> | fbaudio <enlace>',
  cooldown: 15,
  async run(m, { command, text, conn }) {
    const platform = detect(command)
    const link = firstUrl(text)
    if (!link) {
      return m.reply(
        `📥 Envía un enlace de ${platform ? platform.toUpperCase() : 'redes sociales'}.\nEjemplo: *${config.prefix[0]}fb https://...*`
      )
    }
    if (platform && !PLATFORMS[platform].test(link)) {
      return m.reply(`⚠️ Ese enlace no parece de ${platform.toUpperCase()}.`)
    }

    const wantsVoice = command.endsWith('notadevoz')
    const wantsAudio = command.endsWith('audio') || wantsVoice

    await m.reply(config.messages.wait)
    const media = await resolveLink(link, wantsAudio)
    const response = await fetch(media.url, { signal: AbortSignal.timeout(60000) })
    if (!response.ok) throw new Error('No pude descargar el archivo.')
    const buffer = Buffer.from(await response.arrayBuffer())
    const title = String(media.title || 'video').replace(/[^\w\s-]/g, '').slice(0, 60) || 'video'

    if (wantsAudio) {
      let audio = buffer
      try {
        audio = wantsVoice ? await toVoiceNote(buffer) : await toMp3(buffer)
      } catch {
        audio = buffer
      }
      return conn.sendMessage(
        m.chat,
        {
          audio,
          mimetype: 'audio/mpeg',
          fileName: `${title}.mp3`,
          ptt: wantsVoice
        },
        { quoted: m.raw }
      )
    }

    return conn.sendMessage(
      m.chat,
      {
        video: buffer,
        mimetype: 'video/mp4',
        fileName: `${title}.mp4`,
        caption: `🎬 *${config.botName}*\n\n📌 ${title}\n📦 ${formatBytes(buffer.length)}`
      },
      { quoted: m.raw }
    )
  }
}
