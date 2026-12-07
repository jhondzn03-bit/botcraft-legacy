import config from '../../config.js'
import { addExif } from '../../lib/sticker.js'
import {
  estimateSeconds,
  imageToAnimatedWebp,
  maxSeconds,
  sendSoundSticker,
  toStickerAudio,
  videoToAnimatedWebp
} from '../../lib/audio-sticker.js'

const SESSION_TTL = 90 * 1000
const MAX_STICKER_BYTES = 1024 * 1024

// Sesión por usuario: imagen o sticker esperando su audio.
const sessions = new Map()

const cleanup = () => {
  const now = Date.now()
  for (const [key, value] of sessions) {
    if (now - value.at > SESSION_TTL) sessions.delete(key)
  }
}

const help = () =>
  [
    '🛷 *GEN AUDIO STICKER*',
    '',
    'Crea *stickers* de *imágenes* o *videos* con *sonido*.',
    '',
    '✿ *Video*:',
    '> envía o responde a un video con *#sa* y sale el sticker con su audio.',
    '',
    '✿ *Imagen*:',
    `> responde a la imagen con *#sa* para abrir una sesión de ${SESSION_TTL / 1000} s`,
    '> y luego responde al *audio* o *nota de voz* con *#sa* para unirlos.',
    '',
    '✿ *Extras*:',
    `▸ *#sa Pack|Autor* cambia el nombre del paquete`,
    '▸ *#sa cancel* cierra la sesión abierta',
    '',
    `_Duración máxima del audio: ${maxSeconds()} s · sticker menor a 1 MB._`
  ].join('\n')

const pickMedia = (m) => {
  const quoted = m.quoted?.isMedia ? m.quoted : null
  return quoted || (m.isMedia ? m : null)
}

const typeOf = (media) => String(media?.mtype || media?.mediaType || '')

export default {
  name: 'sa',
  alias: ['saudio', 'audiotsticker', 'stickeraudio', 'audiostream'],
  category: 'stickers',
  desc: 'Sticker con sonido: video directo o imagen + audio en sesión',
  usage: 'sa (responde a video, imagen o audio)',
  cooldown: 10,
  async run(m, { conn, args, text }) {
    cleanup()
    const option = String(args[0] || '').toLowerCase()

    if (option === 'cancel' || option === 'cancelar' || option === 'stop') {
      if (!sessions.has(m.sender)) return m.reply('ℹ️ No tienes una sesión de audio sticker abierta.')
      sessions.delete(m.sender)
      return m.reply('🗑️ Sesión de audio sticker cerrada.')
    }

    const media = pickMedia(m)
    if (!media) return m.reply(help())

    // Nombre de paquete: .sa Mi Pack|Mi Autor
    const packName = String(text || '').includes('|')
      ? String(text).split('|')[0].trim()
      : undefined
    const packAuthor = String(text || '').includes('|')
      ? String(text).split('|')[1]?.trim()
      : undefined

    const kind = typeOf(media)
    const isVideo = kind.includes('video')
    const isImage = kind.includes('image') || kind.includes('sticker')
    const isAudio = kind.includes('audio')

    // ── Video: sticker con su propio audio ───────────────────────
    if (isVideo) {
      await m.reply(config.messages.wait)
      const buffer = await media.download()

      const audio = await toStickerAudio(buffer)
      if (!audio || audio.length < 2500) {
        return m.reply('⚠️ Ese video no tiene audio. Usa *#sticker* para el sticker sin sonido.')
      }

      const seconds = estimateSeconds(audio)
      const webp = await addExif(
        await videoToAnimatedWebp(buffer, seconds),
        packName || config.sticker.packname,
        packAuthor || config.sticker.author,
        ['🎵']
      )

      if (webp.length > MAX_STICKER_BYTES) {
        return m.reply('⚠️ El sticker pasa de 1 MB y WhatsApp no lo reproduciría. Prueba con un video más corto.')
      }

      await sendSoundSticker(conn, m.chat, {
        sticker: webp,
        audio,
        seconds,
        quoted: m.raw
      })
      return
    }

    // ── Imagen: abrir sesión y esperar el audio ──────────────────
    if (isImage) {
      const buffer = await media.download()
      sessions.set(m.sender, { buffer, kind, at: Date.now(), packName, packAuthor })
      return m.reply(
        [
          '🖼️ *Imagen guardada*',
          '',
          `Ahora responde a un *audio* o *nota de voz* con *#sa* en los próximos ${SESSION_TTL / 1000} s`,
          'y te devuelvo el sticker con ese sonido.',
          '',
          '▸ Para cancelar: *#sa cancel*'
        ].join('\n')
      )
    }

    // ── Audio: unirlo a la imagen guardada ───────────────────────
    if (isAudio) {
      const session = sessions.get(m.sender)
      if (!session) {
        return m.reply('📷 Primero responde a una *imagen* con *#sa* y luego al audio, así se unen.')
      }

      await m.reply(config.messages.wait)
      const audioBuffer = await media.download()
      const audio = await toStickerAudio(audioBuffer)
      const seconds = estimateSeconds(audio)

      const webp = await addExif(
        await imageToAnimatedWebp(session.buffer, seconds),
        session.packName || packName || config.sticker.packname,
        session.packAuthor || packAuthor || config.sticker.author,
        ['🎵']
      )

      if (webp.length > MAX_STICKER_BYTES) {
        return m.reply('⚠️ El sticker pasa de 1 MB. Prueba con una imagen más simple o un audio más corto.')
      }

      sessions.delete(m.sender)
      await sendSoundSticker(conn, m.chat, {
        sticker: webp,
        audio,
        seconds,
        quoted: m.raw
      })
      return
    }

    return m.reply(help())
  }
}
