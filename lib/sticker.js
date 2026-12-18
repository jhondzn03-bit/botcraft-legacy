import fs from 'fs-extra'
import path from 'path'
import sharp from 'sharp'
import ffmpeg from 'fluent-ffmpeg'
import ffmpegPath from 'ffmpeg-static'
import webpmux from 'node-webpmux'

const { Image } = webpmux
import config from '../config.js'
import { randomId } from './functions.js'

const bin = ffmpegPath && fs.existsSync(ffmpegPath) ? ffmpegPath : 'ffmpeg'
ffmpeg.setFfmpegPath(bin)

export const ffmpegBinary = bin

// Ruta absoluta: ffmpeg no falla aunque el proceso cambie de carpeta.
const tmpDir = path.resolve(config.tmpDir, 'media')

const tempFile = async (extension, buffer) => {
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

export const imageToWebp = async (buffer) => {
  const output = await sharp(buffer)
    .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 85 })
    .toBuffer()
  return output
}

export const videoToWebp = async (buffer) => {
  const input = await tempFile('mp4', buffer)
  try {
    const output = await runFfmpeg(
      input,
      [
        '-vcodec',
        'libwebp',
        '-vf',
        `scale=512:512:force_original_aspect_ratio=decrease,fps=15,pad=512:512:-1:-1:color=white@0.0`,
        '-loop',
        '0',
        '-ss',
        '0',
        '-t',
        String(config.sticker.maxVideoSeconds),
        '-pix_fmt',
        'yuva420p',
        '-an',
        '-vsync',
        '0'
      ],
      'webp'
    )
    return output
  } finally {
    await fs.remove(input).catch(() => {})
  }
}

export const addExif = async (
  webpBuffer,
  packname = config.sticker.packname,
  author = config.sticker.author,
  emojis = ['🛠️']
) => {
  const image = new Image()
  await image.load(webpBuffer)
  const json = {
    'sticker-pack-id': randomId(16),
    'sticker-pack-name': packname,
    'sticker-pack-publisher': author,
    emojis
  }
  const exifHeader = Buffer.from([
    0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x00, 0x41, 0x57, 0x07, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x16, 0x00, 0x00, 0x00
  ])
  const jsonBuffer = Buffer.from(JSON.stringify(json), 'utf8')
  const exif = Buffer.concat([exifHeader, jsonBuffer])
  exif.writeUIntLE(jsonBuffer.length, 14, 4)
  image.exif = exif
  const result = await image.save(null)
  return Buffer.from(result)
}

/**
 * Convierte una imagen o un video en sticker WebP con la firma de BOTCRAFT LEGACY.
 */
export const createSticker = async (buffer, { animated = false, packname, author, emojis } = {}) => {
  const webp = animated ? await videoToWebp(buffer) : await imageToWebp(buffer)
  return addExif(webp, packname, author, emojis)
}

export const stickerToImage = async (buffer) =>
  sharp(buffer, { animated: false }).png().toBuffer()

export const gifToMp4 = async (buffer) => {
  const input = await tempFile('gif', buffer)
  try {
    return await runFfmpeg(
      input,
      [
        '-movflags',
        'faststart',
        '-pix_fmt',
        'yuv420p',
        '-vf',
        'scale=trunc(iw/2)*2:trunc(ih/2)*2',
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '28',
        '-an'
      ],
      'mp4'
    )
  } finally {
    await fs.remove(input).catch(() => {})
  }
}

export const toMp3 = async (buffer) => {
  const input = await tempFile('input', buffer)
  try {
    return await runFfmpeg(
      input,
      ['-vn', '-acodec', 'libmp3lame', '-ar', '44100', '-ac', '2', '-b:a', '128k'],
      'mp3'
    )
  } finally {
    await fs.remove(input).catch(() => {})
  }
}

export const toVoiceNote = async (buffer) => {
  const input = await tempFile('input', buffer)
  try {
    return await runFfmpeg(
      input,
      ['-vn', '-acodec', 'libopus', '-ar', '48000', '-ac', '1', '-b:a', '64k', '-f', 'ogg'],
      'ogg'
    )
  } finally {
    await fs.remove(input).catch(() => {})
  }
}

export const toVideoMp4 = async (buffer) => {
  const input = await tempFile('input', buffer)
  try {
    return await runFfmpeg(input, ['-movflags', 'faststart', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-c:a', 'aac'], 'mp4')
  } finally {
    await fs.remove(input).catch(() => {})
  }
}

export const cleanTempMedia = async () => {
  await fs.emptyDir(tmpDir).catch(() => {})
}

export const audioDuration = (buffer) =>
  new Promise(async (resolve) => {
    const input = await tempFile('input', buffer)
    ffmpeg.ffprobe(input, (error, metadata) => {
      fs.remove(input).catch(() => {})
      resolve(error ? 0 : Number(metadata?.format?.duration || 0))
    })
  })
