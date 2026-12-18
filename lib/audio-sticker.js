import fs from 'fs-extra'
import path from 'path'
import ffmpeg from 'fluent-ffmpeg'
import { proto, prepareWAMessageMedia, generateMessageIDV2 } from 'yo-soy-yo-baileys'
import config from '../config.js'
import { randomId } from './functions.js'
import { ffmpegBinary } from './sticker.js'

ffmpeg.setFfmpegPath(ffmpegBinary)

// Ruta absoluta: ffmpeg no falla aunque el proceso cambie de carpeta.
const tmpDir = path.resolve(config.tmpDir, 'media')

// ─────────────────────────────────────────────────────────────
// Parche del proto: el fork no trae `audioStickerMessage` (campo 134)
// ni `StickerMessage.audioMessage` (campo 26). Como el encode de Baileys
// llama a proto.Message.encode en tiempo de envío, aquí se intercepta
// únicamente el mensaje marcado y se devuelven los bytes ya armados.
// ─────────────────────────────────────────────────────────────
const RAW = Symbol('rawSoundSticker')

const WRITE_RAW = (value, buffer, position) => buffer.set(value, position)

if (!proto.Message.__botcraftSoundSticker) {
  const originalEncode = proto.Message.encode
  const WriterClass = originalEncode({}).constructor

  proto.Message.encode = function encode(message, writer) {
    const raw = message?.[RAW]
    if (raw instanceof Buffer) {
      // Se escribe dentro del writer recibido (fork de protobufjs) para que
      // los mensajes anidados, como deviceSentMessage, sigan siendo válidos.
      const target = writer || new WriterClass()
      target._push(WRITE_RAW, raw.length, raw)
      return target
    }
    return originalEncode.call(this, message, writer)
  }
  proto.Message.__botcraftSoundSticker = true
}

const varint = (value) => {
  const bytes = []
  let current = Number(value)
  while (current >= 0x80) {
    bytes.push((current & 0x7f) | 0x80)
    current = Math.floor(current / 128)
  }
  bytes.push(current)
  return Buffer.from(bytes)
}

/** Campo protobuf de tipo bytes: tag + longitud + contenido. */
const field = (number, payload) =>
  Buffer.concat([varint((number << 3) | 2), varint(payload.length), payload])

/** Campo protobuf de tipo varint (usado para premium = 0). */
const intField = (number, value) => Buffer.concat([varint(number << 3), varint(value)])

const writeTemp = async (extension, buffer) => {
  await fs.ensureDir(tmpDir)
  const file = path.join(tmpDir, `${randomId(8)}.${extension}`)
  await fs.writeFile(file, buffer)
  return file
}

const runFfmpeg = (input, args, extension) =>
  new Promise(async (resolve, reject) => {
    const output = path.join(tmpDir, `${randomId(8)}.${extension}`)
    try {
      await fs.ensureDir(tmpDir)
    } catch (error) {
      return reject(error)
    }
    const options = args.includes('-y') ? args : ['-y', ...args]
    ffmpeg(input)
      .outputOptions(options)
      .on('error', async (error) => {
        await fs.remove(output).catch(() => {})
        reject(new Error(`ffmpeg: ${error.message}`))
      })
      .on('end', async () => {
        try {
          const buffer = await fs.readFile(output)
          await fs.remove(output).catch(() => {})
          resolve(buffer)
        } catch (error) {
          reject(error)
        }
      })
      .save(output)
  })

export const maxSeconds = () => Number(config.sticker.maxAudioSeconds || 10)

/**
 * Convierte cualquier video/audio en Ogg Opus listo para el sticker.
 */
export const toStickerAudio = async (buffer) => {
  const input = await writeTemp('input', buffer)
  try {
    return await runFfmpeg(
      input,
      [
        '-vn',
        '-t',
        String(maxSeconds()),
        '-acodec',
        'libopus',
        '-ar',
        '48000',
        '-ac',
        '1',
        '-b:a',
        '64k',
        '-f',
        'ogg'
      ],
      'ogg'
    )
  } finally {
    await fs.remove(input).catch(() => {})
  }
}

/**
 * Un sticker con sonido tiene que ser animado. Para las imágenes se genera
 * un WebP animado con un zoom suave que dura lo mismo que el audio.
 */
export const imageToAnimatedWebp = async (buffer, seconds = 4) => {
  const duration = Math.max(2, Math.min(seconds, maxSeconds()))
  const input = await writeTemp('img', buffer)

  // Un WebP con sonido tiene que estar animado, así que la imagen se
  // convierte primero en un video con zoom suave y luego en WebP animado.
  try {
    const frames = Math.round(duration * 15)
    const video = await runFfmpeg(
      input,
      [
        '-vf',
        `scale=1024:1024:force_original_aspect_ratio=increase,crop=1024:1024,zoompan=z='min(zoom+0.0015,1.25)':d=${frames}:s=512x512:fps=15,format=yuv420p`,
        '-t',
        String(duration),
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-pix_fmt',
        'yuv420p'
      ],
      'mp4'
    )
    return await videoToAnimatedWebp(video, duration)
  } finally {
    await fs.remove(input).catch(() => {})
  }
}

export const videoToAnimatedWebp = async (buffer, seconds = 6) => {
  const input = await writeTemp('mp4', buffer)
  try {
    return await runFfmpeg(
      input,
      [
        '-vcodec',
        'libwebp',
        '-vf',
        'scale=512:512:force_original_aspect_ratio=decrease,fps=15,pad=512:512:-1:-1:color=white@0.0',
        '-loop',
        '0',
        '-t',
        String(Math.max(1, Math.min(seconds, maxSeconds()))),
        '-pix_fmt',
        'yuva420p',
        '-an',
        '-vsync',
        '0'
      ],
      'webp'
    )
  } finally {
    await fs.remove(input).catch(() => {})
  }
}

/**
 * Duración del audio sin ffprobe: se calcula con el tamaño del Opus
 * (48 kHz mono a 64 kbps ≈ 8 KB/s).
 */
export const estimateSeconds = (ogg, bytesPerSecond = 8000) =>
  Math.max(1, Math.round((ogg?.length || bytesPerSecond) / bytesPerSecond))

/**
 * Arma los bytes del mensaje `audioStickerMessage` a partir de los objetos
 * ya subidos (stickerMessage y audioMessage del proto).
 */
export const encodeSoundStickerMessage = ({ stickerMessage, audioMessage, contextInfo }) => {
  const visual = { ...stickerMessage }
  if (contextInfo) visual.contextInfo = contextInfo

  const audioBytes = proto.Message.AudioMessage.encode(
    proto.Message.AudioMessage.fromObject(audioMessage)
  ).finish()

  const stickerBytes = proto.Message.StickerMessage.encode(
    proto.Message.StickerMessage.fromObject(visual)
  ).finish()

  // StickerMessage: premium = 0 (24) y audioMessage (26).
  const stickerWithAudio = Buffer.concat([
    Buffer.from(stickerBytes),
    intField(24, 0),
    field(26, Buffer.from(audioBytes))
  ])

  return field(134, field(1, field(26, stickerWithAudio)))
}

/**
 * Sube el sticker y el audio y arma el mensaje `audioStickerMessage`
 * (Message.134 → FutureProofMessage.1 → Message.26 sticker + StickerMessage.26 audio).
 */
export const buildSoundStickerPayload = async ({
  conn,
  sticker,
  audio,
  seconds,
  contextInfo
}) => {
  const upload = conn.waUploadToServer

  const [stickerMedia, audioMedia] = await Promise.all([
    prepareWAMessageMedia({ sticker, isAnimated: true, width: 512, height: 512 }, { upload }),
    prepareWAMessageMedia(
      { audio, mimetype: 'audio/ogg; codecs=opus', seconds, ptt: false },
      { upload }
    )
  ])

  if (!stickerMedia?.stickerMessage) throw new Error('No se pudo subir el sticker')
  if (!audioMedia?.audioMessage) throw new Error('No se pudo subir el audio')

  return encodeSoundStickerMessage({
    stickerMessage: stickerMedia.stickerMessage,
    audioMessage: audioMedia.audioMessage,
    contextInfo
  })
}

/**
 * Envía el sticker con sonido a un chat.
 */
export const sendSoundSticker = async (conn, jid, { sticker, audio, seconds, quoted }) => {
  // relayMessage no abre sesiones de cifrado: hay que pedirlas antes.
  if (typeof conn.assertSessions === 'function') {
    await conn.assertSessions([jid], true).catch(() => {})
  }

  const contextInfo = quoted
    ? { stanzaId: quoted.key?.id, participant: quoted.key?.participant || quoted.key?.remoteJid, quotedMessage: quoted.message }
    : undefined

  const raw = await buildSoundStickerPayload({ conn, sticker, audio, seconds, contextInfo })

  const messageId = generateMessageIDV2(conn.user?.id)
  const message = { [RAW]: raw }

  await conn.relayMessage(jid, message, { messageId })
  return messageId
}
