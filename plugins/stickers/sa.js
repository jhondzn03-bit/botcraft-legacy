import config from '../../config.js'
import { createSticker, toVoiceNote } from '../../lib/sticker.js'

// Pista de audio real (no silencio) suele superar los 3 KB en Ogg/Opus.
const MIN_AUDIO_BYTES = 2500

/**
 * Sticker animado + audio.
 *
 * WhatsApp no permite incrustar sonido dentro de un WebP en la mayoría de
 * clientes (el formato de "sound sticker" todavía se está desplegando), así
 * que el bot envía el sticker animado y su audio en un mismo paquete:
 * primero el sticker y luego la nota de voz respondiendo a ese sticker.
 */
export default {
  name: 'sa',
  alias: ['saudio', 'stickeraudio', 'audiostream'],
  category: 'stickers',
  desc: 'Sticker animado de un video con su audio',
  usage: 'sa (responde a un video con audio)',
  cooldown: 8,
  async run(m, { conn }) {
    const quoted = m.quoted?.isMedia ? m.quoted : null
    const source = quoted || (m.isMedia ? m : null)

    if (!source) {
      return m.reply(
        [
          `🎵 *${config.botName}* — Sticker con audio`,
          '',
          'Responde a un *video con sonido* con *#sa* y el bot te devuelve:',
          '▸ el sticker animado',
          '▸ el audio del video como nota de voz',
          '',
          'También sirve con GIF y con stickers animados.',
          '',
          '_Nota: WhatsApp todavía no permite sonido dentro del sticker en todos_',
          '_los clientes, por eso se envía el audio pegado al sticker._'
        ].join('\n')
      )
    }

    const isVideo = /video/.test(String(source.mtype || '')) || source.mtype === 'videoMessage'
    if (!isVideo) {
      return m.reply('🎵 Responde a un *video* (o GIF) con *#sa* para sacar el sticker con su audio.')
    }

    await m.reply(config.messages.wait)
    const buffer = await source.download()

    const sticker = await createSticker(buffer, { animated: true })
    const stickerMessage = await conn.sendMessage(m.chat, { sticker }, { quoted: m.raw })

    let voice = null
    try {
      voice = await toVoiceNote(buffer)
    } catch {
      voice = null
    }

    if (!voice || voice.length < MIN_AUDIO_BYTES) {
      return m.reply('⚠️ Ese video no tiene audio (o es silencio), así que solo envié el sticker animado.')
    }

    try {
      await conn.sendMessage(
        m.chat,
        { audio: voice, ptt: true, mimetype: 'audio/ogg; codecs=opus' },
        { quoted: stickerMessage }
      )
    } catch (error) {
      return m.reply(`⚠️ No pude convertir el audio: ${error.message}`)
    }
  }
}
