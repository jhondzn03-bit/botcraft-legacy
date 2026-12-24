/**
 * Stickers extra: texto a sticker (attp/ttp), stickers con imagen citada,
 * metadatos, conversión a video, reacción, búsqueda de stickers y wm2.
 */
import sharp from 'sharp'
import config from '../config.js'
import db from './database.js'
import {
  getBuffer,
  pickRandom,
  randomInt
} from './functions.js'
import {
  addExif,
  createSticker,
  gifToMp4,
  imageToWebp,
  stickerToImage,
  videoToWebp
} from './sticker.js'

const esc = (text = '') =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const TEXT_STYLES = {
  attp: { bg: 'none', fill: '#ff2d95', stroke: '#ffffff', emojis: ['💖'] },
  attp2: { bg: 'linear-gradient', fill: '#00e5ff', stroke: '#001f3f', emojis: ['✨'] },
  ttp: { bg: '#ffffff', fill: '#111827', stroke: '#ffffff', emojis: ['✍️'] },
  ttp2: { bg: '#000000', fill: '#22c55e', stroke: '#000000', emojis: ['💚'] },
  ttp3: { bg: '#4c1d95', fill: '#fde047', stroke: '#4c1d95', emojis: ['💜'] },
  ttp4: { bg: '#f97316', fill: '#ffffff', stroke: '#f97316', emojis: ['🧡'] },
  ttp5: { bg: '#0ea5e9', fill: '#ffffff', stroke: '#0ea5e9', emojis: ['💙'] },
  prueba: { bg: '#0f766e', fill: '#ffffff', stroke: '#0f766e', emojis: ['🧪'] },
  sp: { bg: '#111827', fill: '#ffffff', stroke: '#111827', emojis: ['⭐'] },
  trigger: { bg: '#7f1d1d', fill: '#ffffff', stroke: '#7f1d1d', emojis: ['😡'] },
  tutu: { bg: '#fbcfe8', fill: '#831843', stroke: '#fbcfe8', emojis: ['🎀'] },
  st: { bg: '#1e3a8a', fill: '#ffffff', stroke: '#1e3a8a', emojis: ['💬'] },
  sss: { bg: '#14532d', fill: '#bbf7d0', stroke: '#14532d', emojis: ['🐍'] }
}

const wrap = (text, max = 16) => {
  const words = String(text).split(/\s+/)
  const lines = []
  let current = ''
  for (const word of words) {
    if ((current + ' ' + word).trim().length > max) {
      if (current) lines.push(current)
      current = word.slice(0, max)
    } else current = (current + ' ' + word).trim()
  }
  if (current) lines.push(current)
  return lines.slice(0, 5)
}

const textSticker = async (text, styleKey = 'attp') => {
  const style = TEXT_STYLES[styleKey] || TEXT_STYLES.attp
  const lines = wrap(text || 'Cuervo Géminis')
  const fontSize = lines.length > 3 ? 64 : lines.length > 1 ? 76 : 92
  const startY = 256 - ((lines.length - 1) * (fontSize + 8)) / 2
  const bg =
    style.bg === 'none'
      ? ''
      : style.bg === 'linear-gradient'
        ? '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f472b6"/><stop offset="0.5" stop-color="#38bdf8"/><stop offset="1" stop-color="#facc15"/></linearGradient></defs><rect width="512" height="512" rx="48" fill="url(#g)"/>'
        : `<rect width="512" height="512" rx="48" fill="${style.bg}"/>`
  const body = lines
    .map(
      (line, i) =>
        `<text x="256" y="${startY + i * (fontSize + 8)}" font-size="${fontSize}" font-weight="bold" font-family="DejaVu Sans, sans-serif" fill="${style.fill}" stroke="${style.stroke}" stroke-width="6" paint-order="stroke" text-anchor="middle">${esc(line)}</text>`
    )
    .join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">${bg}${body}</svg>`
  const webp = await sharp(Buffer.from(svg)).webp({ quality: 90 }).toBuffer()
  return addExif(webp, config.sticker.packname, config.sticker.author, style.emojis)
}

const quotedSticker = async (m) => {
  const quoted = m.quoted
  if (!quoted || quoted.mtype !== 'stickerMessage') return null
  return quoted.download()
}

const quotedImageOrSticker = async (m) => {
  const quoted = m.quoted
  if (!quoted) return null
  const type = String(quoted.mtype || '')
  if (/image|sticker/i.test(type)) return { buffer: await quoted.download(), type }
  return null
}

const stickerSearch = async (query) => {
  const available = ['hug', 'pat', 'kiss', 'slap', 'happy', 'wave', 'wink', 'smile', 'dance', 'cry', 'cuddle', 'poke', 'tickle', 'bonk', 'smug', 'stare', 'pout', 'shy', 'nope', 'peek', 'run', 'clap', 'scared', 'sing', 'handhold', 'blowkiss', 'think', 'laugh', 'bite', 'kick', 'punch', 'highfive', 'bored', 'sleep', 'blush', 'angry', 'feed', 'baka', 'handshake', 'nod', 'salute', 'shrug', 'thumbsup', 'waifu', 'neko']
  const maps = {
    feliz: 'happy', triste: 'cry', alegre: 'happy', amor: 'kiss', beso: 'kiss', abrazo: 'hug', abrazar: 'hug',
    caricia: 'pat', acariciar: 'pat', golpe: 'slap', cachetada: 'slap', baile: 'dance', bailar: 'dance',
    saludo: 'wave', saludar: 'wave', guino: 'wink', sonrisa: 'smile', sonreir: 'smile', enojo: 'angry',
    enojado: 'angry', dormir: 'sleep', aburrido: 'bored', pensando: 'think', pensar: 'think', reir: 'laugh',
    cosquillas: 'tickle', bonk: 'bonk', shy: 'shy', timido: 'shy', peek: 'peek', mirar: 'stare'
  }
  const raw = String(query || '').toLowerCase().trim()
  const exact = available.find((item) => raw.includes(item))
  const mapped = Object.entries(maps).find(([key]) => raw.includes(key))?.[1]
  const api = exact || mapped || 'waifu'
  const response = await fetch(`https://nekos.best/api/v2/${api}?amount=1`, {
    signal: AbortSignal.timeout(12000),
    headers: { 'user-agent': `BOTCRAFT-LEGACY/${config.version}` }
  })
  if (!response.ok) throw new Error('No pude buscar stickers en este momento.')
  const data = await response.json()
  const url = data?.results?.[0]?.url
  if (!url) throw new Error('Sin resultados de stickers.')
  return { url, api }
}

export const extraStickers = async (command, m, ctx = {}) => {
  const { conn, text = '', args = [], user, prefix = '.' } = ctx
  const raw = String(text || '').trim()

  if (TEXT_STYLES[command]) {
    const content = raw || (command === 'prueba' ? 'Prueba de sticker ✨' : '')
    if (!content) return m.reply(`🧩 Uso: *${prefix}${command} <texto>*`)
    await m.reply(config.messages.wait)
    const sticker = await textSticker(content, command)
    return conn.sendMessage(m.chat, { sticker }, { quoted: m.raw })
  }

  if (command === 'semoji') {
    const content = raw || pickRandom(['😎', '🔥', '❤️', '😂', '🐦‍⬛', '♊'])
    await m.reply(config.messages.wait)
    const sticker = await textSticker(content, 'attp2')
    return conn.sendMessage(m.chat, { sticker }, { quoted: m.raw })
  }

  if (command === 'stickerrandom') {
    const emojis = ['😎', '🔥', '❤️', '😂', '🐦‍⬛', '♊', '🐱', '✨', '🌊', '🎉']
    const sticker = await textSticker(`${pickRandom(emojis)} ${pickRandom(['Cuervo Géminis', 'BOTCRAFT', 'CUERVO GÉMINIS', '¡Hola!'])}`, pickRandom(Object.keys(TEXT_STYLES)))
    return conn.sendMessage(m.chat, { sticker }, { quoted: m.raw })
  }

  if (['sgay', 'smongus', 'wm2', 'smaker', 'stikertele'].includes(command)) {
    let source = await quotedImageOrSticker(m)
    if (!source && command === 'stikertele') {
      const url = raw.match(/https?:\/\/\S+\.(?:png|jpe?g|webp|gif)/i)?.[0]
      if (url) source = { buffer: await getBuffer(url, { timeout: 20000, maxMb: 10 }), type: 'image' }
    }
    if (source) {
      await m.reply(config.messages.wait)
      let sticker
      if (command === 'wm2') {
        const meta = await sharp(source.buffer, { animated: false }).metadata().catch(() => ({}))
        const width = meta.width || 512
        const height = meta.height || 512
        const overlay = Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><text x="${width - 12}" y="${height - 14}" font-size="${Math.max(16, Math.round(width / 18))}" font-family="DejaVu Sans, sans-serif" font-weight="bold" fill="#ffffff" stroke="#000000" stroke-width="3" paint-order="stroke" text-anchor="end">${esc(raw || config.botName)}</text></svg>`
        )
        const webp = await sharp(source.buffer, { animated: false })
          .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
          .composite([{ input: overlay }])
          .webp({ quality: 88 })
          .toBuffer()
        sticker = await addExif(webp, config.sticker.packname, config.sticker.author, ['💧'])
      } else {
        const webp = await imageToWebp(source.buffer)
        sticker = await addExif(webp, config.sticker.packname, config.sticker.author, ['✨'])
      }
      return conn.sendMessage(m.chat, { sticker }, { quoted: m.raw })
    }
    if (command === 'sgay') {
      const sticker = await textSticker(raw || '🏳️‍🌈 GAY', 'attp2')
      return conn.sendMessage(m.chat, { sticker }, { quoted: m.raw })
    }
    if (command === 'smongus') {
      const sticker = await textSticker(raw || 'ඞ AMONG US', 'sp')
      return conn.sendMessage(m.chat, { sticker }, { quoted: m.raw })
    }
    if (command === 'wm2') {
      return m.reply(`💧 Responde a una imagen con *${prefix}wm2 <marca de agua>*.`)
    }
    return m.reply(`🧩 Responde a una imagen o sticker con *${prefix}${command}*.`)
  }

  if (command === 'delmeta' || command === 'delstickermeta') {
    const webp = await quotedSticker(m)
    if (!webp) return m.reply(`🧹 Responde a un sticker con *${prefix}${command}* para quitarle los metadatos.`)
    const clean = await sharp(webp, { animated: false }).webp({ quality: 90 }).toBuffer()
    return conn.sendMessage(m.chat, { sticker: clean }, { quoted: m.raw })
  }

  if (command === 'getexif') {
    const webp = await quotedSticker(m)
    if (!webp) return m.reply(`🔍 Responde a un sticker con *${prefix}getexif*.`)
    const textBuf = webp.toString('utf8')
    const match = textBuf.match(/\{"sticker-pack-id"[\s\S]*?\}/)
    if (!match) return m.reply('🔍 Este sticker no tiene metadatos de BOTCRAFT.')
    try {
      const data = JSON.parse(match[0])
      return m.reply(
        [
          '🔍 *METADATOS DEL STICKER*',
          '',
          `📦 Paquete: *${data['sticker-pack-name'] || '—'}*`,
          `✍️ Autor: *${data['sticker-pack-publisher'] || '—'}*`,
          `😀 Emojis: ${(data.emojis || []).join(' ') || '—'}`
        ].join('\n')
      )
    } catch {
      return m.reply('🔍 No pude leer los metadatos del sticker.')
    }
  }

  if (command === 'setstickermeta') {
    const parts = raw.split(/\s*\|\s*/)
    const packname = (parts[0] || '').trim()
    const author = (parts[1] || '').trim()
    if (!packname) {
      return m.reply(`🏷️ Uso: *${prefix}setstickermeta Nombre del paquete | Autor*\n\nTambién puedes responder a un sticker para aplicarlo.`)
    }
    const webp = await quotedSticker(m)
    if (webp) {
      const clean = await sharp(webp, { animated: false }).webp({ quality: 90 }).toBuffer()
      const sticker = await addExif(clean, packname, author || config.sticker.author, ['✨'])
      return conn.sendMessage(m.chat, { sticker }, { quoted: m.raw })
    }
    user.stickerPack = packname
    user.stickerAuthor = author || user.stickerAuthor || ''
    db.scheduleSave(500)
    return m.reply(`🏷️ Metadatos guardados: *${packname}*${author ? ` — ${author}` : ''}`)
  }

  if (command === 'tovid') {
    const quoted = m.quoted
    if (!quoted) return m.reply(`🎬 Responde a un sticker o video con *${prefix}tovid*.`)
    const buffer = await quoted.download()
    await m.reply(config.messages.wait)
    const type = String(quoted.mtype || '')
    let video
    if (type.includes('video')) video = buffer
    else if (type === 'stickerMessage') {
      try {
        video = await gifToMp4(buffer)
      } catch {
        const png = await stickerToImage(buffer)
        video = await gifToMp4(await createSticker(png))
      }
    } else {
      return m.reply('🎬 Responde a un sticker animado o a un video.')
    }
    return conn.sendMessage(
      m.chat,
      { video, mimetype: 'video/mp4', caption: `🎬 Sticker convertido a video\n— ${config.botName}` },
      { quoted: m.raw }
    )
  }

  if (command === 'react') {
    const quoted = m.quoted
    if (!quoted) return m.reply(`😀 Responde a un mensaje con *${prefix}react 😂*`)
    const emoji = raw || pickRandom(['😂', '🔥', '❤️', '👍', '😎', '✨', '😮', '🎉'])
    try {
      await conn.sendMessage(m.chat, {
        react: {
          text: emoji,
          key: {
            remoteJid: m.chat,
            fromMe: Boolean(quoted.fromMe),
            id: quoted.id,
            participant: quoted.sender
          }
        }
      })
      return
    } catch (error) {
      return m.reply(`⚠️ No pude reaccionar: ${String(error.message || error).slice(0, 120)}`)
    }
  }

  if (command === 'searchsticker' || command === 'stickersearch' || command === 'stickersus' || command === 'search-sticker') {
    if (!m.quoted && !raw) return m.reply(`🔎 Uso: *${prefix}${command} <búsqueda>*\nEjemplo: *${prefix}${command} feliz*`)
    await m.reply('🔎 Buscando sticker...')
    try {
      const { url } = await stickerSearch(raw || 'waifu')
      const buffer = await getBuffer(url, { timeout: 25000, maxMb: 12 })
      let webp
      try {
        const mp4 = await gifToMp4(buffer)
        if (mp4) webp = await videoToWebp(mp4)
      } catch {
        webp = null
      }
      if (!webp) webp = await imageToWebp(buffer)
      const sticker = await addExif(webp, config.sticker.packname, config.sticker.author, ['🔎'])
      return conn.sendMessage(m.chat, { sticker }, { quoted: m.raw })
    } catch (error) {
      return m.reply(`⚠️ No pude buscar stickers: ${String(error.message || error).slice(0, 140)}`)
    }
  }

  return m.reply(`⚠️ Comando *${command}* no reconocido.`)
}
