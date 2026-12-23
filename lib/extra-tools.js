/**
 * Herramientas extra: efectos de audio (ffmpeg), filtros de imagen (sharp),
 * logos, tarjetas, búsquedas, clima espacial, ISS, IP, PDF, QR, etc.
 */
import path from 'path'
import os from 'os'
import fs from 'fs-extra'
import { execFile } from 'child_process'
import sharp from 'sharp'
import config from '../config.js'
import db from './database.js'
import {
  bareJid,
  digitsOf,
  displayName,
  firstUrl,
  formatBytes,
  getBuffer,
  getJson,
  mentionJid,
  pickRandom,
  randomInt,
  resolveTargetJid
} from './functions.js'
import { bingSearch } from './image-search.js'
import { answerQuestion, analyzeScreenshot, visionEnabled } from './ia.js'
import { ffmpegBinary, toVoiceNote } from './sticker.js'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
const tmpDir = path.resolve(config.paths?.tmpDir || 'tmp')

const ffmpeg = (args, timeout = 90000) =>
  new Promise((resolve, reject) => {
    execFile(ffmpegBinary(), args, { timeout, maxBuffer: 64 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (error) reject(new Error(String(stderr || error.message).slice(0, 300)))
      else resolve({ stdout, stderr })
    })
  })

const quotedMedia = async (m, kinds = ['image']) => {
  const quoted = m.quoted
  if (!quoted) return null
  const type = String(quoted.mtype || '')
  if (kinds.some((kind) => type.includes(kind))) {
    return { buffer: await quoted.download(), type, quoted }
  }
  return null
}

const sendImage = async (m, ctx, buffer, caption = '') => {
  const { conn } = ctx
  return conn.sendMessage(m.chat, { image: buffer, caption: `${caption}${caption ? '\n\n' : ''}— ${config.botName}` }, { quoted: m.raw })
}

const sendSticker = async (m, ctx, buffer) => {
  return ctx.conn.sendMessage(m.chat, { sticker: buffer }, { quoted: m.raw })
}

const wrapText = (text, maxChars = 80) => {
  const lines = []
  for (const paragraph of String(text).split(/\r?\n/)) {
    let current = ''
    for (const word of paragraph.split(/\s+/)) {
      if ((current + ' ' + word).trim().length > maxChars) {
        if (current) lines.push(current)
        current = word
      } else current = (current + ' ' + word).trim()
    }
    lines.push(current)
  }
  return lines
}

const buildPdf = (text) => {
  const lines = wrapText(text, 82).slice(0, 120)
  const esc = (line) => line.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
  let content = 'BT /F1 11 Tf 50 790 Td 14 TL\n'
  for (const line of lines) content += `(${esc(line)}) Tj T*\n`
  content += 'ET'
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  ]
  let pdf = '%PDF-1.4\n'
  const offsets = [0]
  objects.forEach((body, index) => {
    offsets.push(Buffer.byteLength(pdf))
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`
  })
  const xref = Buffer.byteLength(pdf)
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  for (let i = 1; i <= objects.length; i += 1) pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  return Buffer.from(pdf, 'latin1')
}

const svgToPng = (svg, width, height) => sharp(Buffer.from(svg)).resize(width, height).png().toBuffer()

const escapeSvg = (text = '') =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const textCard = async (text, { bg = '#0f766e', fg = '#ffffff', title = '' } = {}) => {
  const lines = wrapText(String(text || '').slice(0, 600), 30).slice(0, 12)
  const height = Math.max(360, 160 + lines.length * 46)
  const body = lines
    .map((line, i) => `<text x="512" y="${title ? 180 : 120 + i * 46}" font-size="32" font-family="sans-serif" fill="${fg}" text-anchor="middle">${escapeSvg(line)}</text>`)
    .join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="${height}">
    <rect width="100%" height="100%" fill="${bg}"/>
    <rect x="24" y="24" width="976" height="${height - 48}" rx="28" fill="none" stroke="${fg}" stroke-opacity="0.4" stroke-width="4"/>
    ${title ? `<text x="512" y="100" font-size="46" font-weight="bold" font-family="sans-serif" fill="${fg}" text-anchor="middle">${escapeSvg(title)}</text>` : ''}
    ${body}
  </svg>`
  return svgToPng(svg, 1024, height)
}

const AUDIO_EFFECTS = {
  bass: { filter: 'bass=g=12', label: 'Bass boost' },
  blown: { filter: 'volume=5,bass=g=18,acrusher=bits=10', label: 'Blown' },
  deep: { filter: 'asetrate=44100*0.8,atempo=1.25', label: 'Deep' },
  earrape: { filter: 'volume=12,acrusher=bits=6', label: 'Earrape' },
  fast: { filter: 'atempo=1.5', label: 'Fast' },
  fat: { filter: 'bass=g=20,volume=1.3', label: 'Fat' },
  nightcore: { filter: 'asetrate=44100*1.3,atempo=0.77', label: 'Nightcore' },
  reverse: { filter: 'areverse', label: 'Reverse' },
  robot: { filter: 'vibrato=f=10:d=0.8,acrusher=bits=8:mode=log:aa=1', label: 'Robot' },
  smooth: { filter: 'lowpass=f=1500,volume=1.2', label: 'Smooth' },
  slow: { filter: 'atempo=0.75', label: 'Slow' },
  speed: { filter: 'atempo=1.35', label: 'Speed' },
  tupai: { filter: 'asetrate=44100*1.6,atempo=0.625,atempo=1.25', label: 'Tupai' }
}

const LOGOS = {
  logochristmas: { emoji: '🎄', bg1: '#14532d', bg2: '#dc2626', title: 'Christmas' },
  logocorazon: { emoji: '❤️', bg1: '#831843', bg2: '#f43f5e', title: 'Heart' },
  logokaneki: { emoji: '🌸', bg1: '#4a044e', bg2: '#ec4899', title: 'Kaneki' },
  logololi: { emoji: '🎀', bg1: '#831843', bg2: '#f9a8d4', title: 'Kawaii' },
  logoneko: { emoji: '🐱', bg1: '#1e3a8a', bg2: '#38bdf8', title: 'Neko' },
  logorem: { emoji: '✨', bg1: '#312e81', bg2: '#a78bfa', title: 'Rem' },
  logos: { emoji: '🔥', bg1: '#7c2d12', bg2: '#f59e0b', title: 'Logo' },
  logosad: { emoji: '🥀', bg1: '#111827', bg2: '#4b5563', title: 'Sad' }
}

const ZODIAC = [
  ['aries', '♈', '21/03-19/04'], ['tauro', '♉', '20/04-20/05'], ['geminis', '♊', '21/05-20/06'],
  ['cancer', '♋', '21/06-22/07'], ['leo', '♌', '23/07-22/08'], ['virgo', '♍', '23/08-22/09'],
  ['libra', '♎', '23/09-22/10'], ['escorpio', '♏', '23/10-21/11'], ['sagitario', '♐', '22/11-21/12'],
  ['capricornio', '♑', '22/12-19/01'], ['acuario', '♒', '20/01-18/02'], ['piscis', '♓', '19/02-20/03']
]

const FACTS = {
  space: [
    'Un día en Venus dura más que un año en Venus.',
    'Júpiter tiene una tormenta más grande que la Tierra.',
    'En el espacio no se puede llorar: las lágrimas se quedan pegadas a los ojos.',
    'La luz del Sol tarda unos 8 minutos en llegar a la Tierra.',
    'Saturno flotaría en un océano lo suficientemente grande.'
  ],
  tech: [
    'El primer bug informático fue una polilla real encontrada en 1947.',
    'Un byte tiene 8 bits y puede representar 256 valores.',
    'El primer sitio web de la historia sigue en línea: info.cern.ch.',
    'Wi-Fi no significa nada en concreto: fue un nombre de marketing.',
    'Los discos duros modernos guardan más información que todos los libros de muchas bibliotecas juntas.'
  ],
  planeta: [
    'Mercurio es el planeta más pequeño y el más cercano al Sol.',
    'Marte tiene la montaña más alta del sistema solar: el Monte Olimpo.',
    'Neptuno tarda 165 años terrestres en dar una vuelta al Sol.',
    'Urano gira de lado.',
    'La Tierra es el único planeta conocido con agua líquida en superficie.'
  ]
}

const searchBing = async (query) => bingSearch(query, 5)

const decodeBing = (url = '') => {
  try {
    if (!/bing\.com\/ck\/a/i.test(url)) return url
    const u = new URL(url).searchParams.get('u') || ''
    if (!u.startsWith('a1')) return url
    const base64 = u.slice(2).replace(/-/g, '+').replace(/_/g, '/')
    return Buffer.from(base64, 'base64').toString('utf8')
  } catch {
    return url
  }
}

const toBase64 = (text) => Buffer.from(String(text)).toString('base64')

const randomName = () => {
  const first = ['Ana', 'Luis', 'María', 'Carlos', 'Sofía', 'Diego', 'Valeria', 'Miguel', 'Camila', 'Jorge']
  const last = ['López', 'García', 'Martínez', 'Ramírez', 'Torres', 'Flores', 'Cruz', 'Morales', 'Vargas', 'Rojas']
  return `${pickRandom(first)} ${pickRandom(last)}`
}

export const extraTools = async (command, m, ctx = {}) => {
  const { conn, text = '', args = [], prefix = '.', metadata, user, chat, isOwner } = ctx
  const raw = String(text || '').trim()

  if (AUDIO_EFFECTS[command]) {
    const effect = AUDIO_EFFECTS[command]
    const media = await quotedMedia(m, ['audio', 'video'])
    if (!media) return m.reply(`🎵 Responde a un audio o video con *${prefix}${command}* para aplicar el efecto *${effect.label}*.`)
    await m.reply(config.messages.wait)
    await fs.ensureDir(tmpDir)
    const input = path.join(tmpDir, `fx-${Date.now()}.in`)
    const output = path.join(tmpDir, `fx-${Date.now()}.mp3`)
    await fs.writeFile(input, media.buffer)
    try {
      await ffmpeg(['-y', '-i', input, '-vn', '-af', effect.filter, '-b:a', '128k', output])
      const audio = await fs.readFile(output)
      return conn.sendMessage(m.chat, { audio, mimetype: 'audio/mpeg', ptt: false, fileName: `${command}.mp3` }, { quoted: m.raw })
    } finally {
      await fs.remove(input).catch(() => {})
      await fs.remove(output).catch(() => {})
    }
  }

  if (['blur', 'difuminar', 'difuminar2', 'mitad', 'pixel', 'tiny', 'sfimg', 'ssimg', 'style', 'cekreso', 'cekresolution', 'tamaño'].includes(command)) {
    const media = await quotedMedia(m, ['image'])
    if (!media) return m.reply(`🖼️ Responde a una imagen con *${prefix}${command}*.`)
    await m.reply(config.messages.wait)
    const src = sharp(media.buffer)
    const meta = await src.metadata()
    if (command === 'cekreso' || command === 'cekresolution' || (command === 'tamaño' && !/^\d+$/.test(raw))) {
      return m.reply(
        [
          `🖼️ *INFORMACIÓN DE LA IMAGEN*`,
          '',
          `📐 Resolución: *${meta.width} x ${meta.height}*`,
          `📦 Tamaño: *${formatBytes(media.buffer.length)}*`,
          `🧩 Formato: *${meta.format || 'desconocido'}*`
        ].join('\n')
      )
    }
    let out
    if (command === 'blur') out = await sharp(media.buffer).blur(10).png().toBuffer()
    else if (command === 'difuminar') out = await sharp(media.buffer).blur(6).png().toBuffer()
    else if (command === 'difuminar2') out = await sharp(media.buffer).blur(20).png().toBuffer()
    else if (command === 'mitad') out = await sharp(media.buffer).resize(Math.max(1, Math.round(meta.width / 2))).png().toBuffer()
    else if (command === 'pixel') {
      const small = await sharp(media.buffer).resize(32).png().toBuffer()
      out = await sharp(small).resize(meta.width, meta.height, { kernel: 'nearest' }).png().toBuffer()
    } else if (command === 'tiny') out = await sharp(media.buffer).resize(160, 160, { fit: 'inside' }).png().toBuffer()
    else if (command === 'tamaño') {
      const width = Number(raw)
      if (!width || width < 16 || width > 4096) return m.reply(`⚙️ Uso: *${prefix}tamaño 800* (responde a una imagen)`)
      out = await sharp(media.buffer).resize(width).png().toBuffer()
    } else if (command === 'sfimg') out = await sharp(media.buffer).sharpen().png().toBuffer()
    else if (command === 'ssimg') out = await sharp(media.buffer).grayscale().png().toBuffer()
    else {
      const style = raw.toLowerCase() || pickRandom(['grayscale', 'sepia', 'negate', 'sharpen'])
      if (style === 'sepia' || style === 'vintage') out = await sharp(media.buffer).tint({ r: 180, g: 140, b: 90 }).png().toBuffer()
      else if (style === 'negate' || style === 'invert') out = await sharp(media.buffer).negate().png().toBuffer()
      else if (style === 'sharpen') out = await sharp(media.buffer).sharpen().png().toBuffer()
      else out = await sharp(media.buffer).grayscale().png().toBuffer()
    }
    return sendImage(m, ctx, out, `🎨 *${command}*`)
  }

  if (LOGOS[command]) {
    if (!raw) return m.reply(`🎨 Uso: *${prefix}${command} <texto>*\nEjemplo: *${prefix}${command} Fondo de Bikini*`)
    const style = LOGOS[command]
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="512">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${style.bg1}"/><stop offset="1" stop-color="${style.bg2}"/></linearGradient></defs>
      <rect width="100%" height="100%" fill="url(#g)"/>
      <circle cx="880" cy="90" r="150" fill="#ffffff" opacity="0.08"/>
      <text x="512" y="210" font-size="120" text-anchor="middle">${style.emoji}</text>
      <text x="512" y="330" font-size="64" font-weight="bold" font-family="sans-serif" fill="#ffffff" text-anchor="middle">${escapeSvg(raw.slice(0, 26))}</text>
      <text x="512" y="410" font-size="28" font-family="sans-serif" fill="#ffffff" opacity="0.8" text-anchor="middle">${style.title} · ${escapeSvg(config.botName)}</text>
    </svg>`
    const image = await svgToPng(svg, 1024, 512)
    return sendImage(m, ctx, image, `🎨 Logo generado`)
  }

  if (command === 'text' || command === 'phmaker' || command === 'fake' || command === 'simpcard') {
    let content = raw
    if (!content) return m.reply(`✏️ Uso: *${prefix}${command} <texto>*`)
    if (command === 'simpcard') {
      const target = resolveTargetJid(m, raw) || m.sender
      const name = displayName(target, metadata)
      return sendImage(m, ctx, await textCard(`${name}\nSIMP ${randomInt(70, 101)}%`, { bg: '#be185d', title: '💖 SIMP CARD' }), '💖 Simp card')
    }
    if (command === 'phmaker') return sendImage(m, ctx, await textCard(content, { bg: '#1e3a8a', title: '🖼️ PH MAKER' }), '🖼️ Imagen creada')
    if (command === 'fake') return sendImage(m, ctx, await textCard(content, { bg: '#075e54', title: '💬 Mensaje' }), '💬 Mensaje falso')
    return sendImage(m, ctx, await textCard(content, { bg: '#0f766e', title: '🔤 TEXTO' }), '🔤 Texto a imagen')
  }

  if (command === 'document' || command === 'pdf') {
    const content = raw || m.quoted?.body || ''
    if (!content) return m.reply(`📄 Uso: *${prefix}${command} <texto>* o responde a un mensaje de texto.`)
    if (command === 'document') {
      return conn.sendMessage(
        m.chat,
        { document: Buffer.from(content, 'utf8'), mimetype: 'text/plain', fileName: 'documento.txt', caption: '📄 Documento generado' },
        { quoted: m.raw }
      )
    }
    const pdf = buildPdf(content)
    return conn.sendMessage(
      m.chat,
      { document: pdf, mimetype: 'application/pdf', fileName: 'documento.pdf', caption: '📄 PDF generado' },
      { quoted: m.raw }
    )
  }

  if (command === 'encrypt') {
    if (!raw) return m.reply(`🔐 Uso: *${prefix}encrypt <texto>*`)
    return m.reply(`🔐 *Texto cifrado (Base64)*\n\n\`${toBase64(raw)}\``)
  }

  if (command === 'ofuscar') {
    if (!raw) return m.reply(`🫥 Uso: *${prefix}ofuscar <texto>*`)
    return m.reply([...raw].join('\u200b'))
  }

  if (command === 'ge' || command === 'google') {
    if (!raw) return m.reply(`🔎 Uso: *${prefix}${command} <búsqueda>*`)
    await m.reply('🔎 Buscando...')
    const results = await searchBing(raw)
    if (!results.length) return m.reply('🔎 No encontré resultados.')
    return m.reply(
      [
        `🔎 *RESULTADOS: ${raw}*`,
        '',
        ...results.map((item, index) => `${index + 1}. *${item.title || 'Sin título'}*\n${decodeBing(item.url)}\n${item.snippet || ''}`.trim())
      ].join('\n\n')
    )
  }

  if (command === 'githubsearch') {
    if (!raw) return m.reply(`🐙 Uso: *${prefix}githubsearch <término>*`)
    await m.reply('🐙 Buscando repositorios...')
    const data = await getJson(`https://api.github.com/search/repositories?q=${encodeURIComponent(raw)}&per_page=5`, { timeout: 15000 })
    const items = data?.items || []
    if (!items.length) return m.reply('🐙 No encontré repositorios.')
    return m.reply(
      [
        `🐙 *GITHUB: ${raw}*`,
        '',
        ...items.map(
          (repo, index) =>
            `${index + 1}. *${repo.full_name}* ⭐ ${repo.stargazers_count}\n   ${repo.description || 'Sin descripción'}\n   ${repo.html_url}`
        )
      ].join('\n')
    )
  }

  if (command === 'npmsearch') {
    if (!raw) return m.reply(`📦 Uso: *${prefix}npmsearch <paquete>*`)
    await m.reply('📦 Buscando en npm...')
    const data = await getJson(`https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(raw)}&size=5`, { timeout: 15000 })
    const items = data?.objects || []
    if (!items.length) return m.reply('📦 No encontré paquetes en npm.')
    return m.reply(
      [
        `📦 *NPM: ${raw}*`,
        '',
        ...items.map((item, index) => {
          const pkg = item.package || {}
          return `${index + 1}. *${pkg.name}* (v${pkg.version || '—'})\n   ${pkg.description || 'Sin descripción'}\n   ${pkg.links?.npm || ''}`
        })
      ].join('\n')
    )
  }

  if (command === 'scsearch') {
    if (!raw) return m.reply(`🎧 Uso: *${prefix}scsearch <canción>*`)
    await m.reply('🎧 Buscando en SoundCloud...')
    const results = await searchBing(`site:soundcloud.com ${raw}`)
    const filtered = results.filter((item) => /soundcloud\.com/i.test(decodeBing(item.url)) || /soundcloud/i.test(item.title))
    if (!filtered.length) return m.reply('🎧 No encontré resultados en SoundCloud.')
    return m.reply(
      [`🎧 *SOUNDCLOUD: ${raw}*`, '', ...filtered.map((item, index) => `${index + 1}. *${item.title}*\n${decodeBing(item.url)}`)].join('\n\n')
    )
  }

  if (command === 'ly') {
    if (!raw) return m.reply(`🎤 Uso: *${prefix}ly <artista - canción>*`)
    await m.reply('🎤 Buscando letra...')
    let artist = ''
    let title = ''
    const parts = raw.split(/\s+-\s+/)
    if (parts.length >= 2) {
      ;[artist, title] = parts
    } else {
      const suggest = await getJson(`https://api.lyrics.ovh/suggest/${encodeURIComponent(raw)}`, { timeout: 15000 })
      const first = suggest?.data?.[0]
      if (first) {
        artist = first.artist?.name || ''
        title = first.title || ''
      }
    }
    if (!artist || !title) return m.reply('🎤 No encontré esa canción. Prueba con *artista - título*.')
    const data = await getJson(`https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`, { timeout: 15000 })
    if (!data?.lyrics) return m.reply('🎤 No encontré la letra de esa canción.')
    return m.reply(`🎤 *${title}* — ${artist}\n\n${String(data.lyrics).slice(0, 3500)}`)
  }

  if (command === 'animal') {
    const option = raw.toLowerCase()
    let url = ''
    if (option === 'perro' || option === 'dog') {
      const data = await getJson('https://dog.ceo/api/breeds/image/random', { timeout: 10000 })
      url = data.message
    } else if (option === 'zorro' || option === 'fox') {
      const data = await getJson('https://randomfox.ca/floof/', { timeout: 10000 })
      url = data.image
    } else {
      url = `https://cataas.com/cat?width=700&_=${Date.now()}`
    }
    const buffer = await getBuffer(url, { timeout: 20000, maxMb: 8 })
    return sendImage(m, ctx, buffer, `🐾 Animal aleatorio${option ? `: ${option}` : ''}`)
  }

  if (['animg', 'girl', 'girls', 'character'].includes(command)) {
    const type = pickRandom(['waifu', 'neko'])
    const data = await getJson(`https://nekos.best/api/v2/${type}?amount=1`, { timeout: 12000, headers: { 'user-agent': `BOTCRAFT-LEGACY/${config.version}` } })
    const url = data?.results?.[0]?.url
    if (!url) return m.reply('⚠️ No pude conseguir la imagen.')
    const buffer = await getBuffer(url, { timeout: 25000, maxMb: 12 })
    return sendImage(m, ctx, buffer, `🌸 Imagen aleatoria de anime`)
  }

  if (command === 'cosplayer') {
    const { sendCharacter } = await import('./anime-characters.js')
    return sendCharacter('cosplay', m, ctx)
  }

  if (['chatgpt', 'copilot', 'openai', 'gpt', 'replia'].includes(command)) {
    if (!raw) return m.reply(`🤖 Uso: *${prefix}${command} <pregunta>*`)
    await conn.sendPresenceUpdate('composing', m.chat).catch(() => {})
    const answer = await answerQuestion({ chat: m.chat, question: raw, jid: m.sender })
    const parts = answer?.parts?.length ? answer.parts : [String(answer?.text || 'No tengo respuesta para eso.')]
    for (const part of parts) await m.reply(part)
    return
  }

  if (['wpaesthetic', 'wpcat', 'wpgaming', 'wpluna', 'wpmontaña', 'wpmoto', 'wpvehiculo', 'wall'].includes(command)) {
    const themes = {
      wpaesthetic: 'aesthetic',
      wpcat: 'cat',
      wpgaming: 'gaming',
      wpluna: 'moon',
      wpmontaña: 'mountain',
      wpmoto: 'motorcycle',
      wpvehiculo: 'car',
      wall: raw || 'wallpaper'
    }
    const url = `https://picsum.photos/seed/${encodeURIComponent(`${themes[command]}-${randomInt(1, 9999)}`)}/1080/1920`
    await m.reply(config.messages.wait)
    const buffer = await getBuffer(url, { timeout: 30000, maxMb: 15 })
    return sendImage(m, ctx, buffer, `🖼️ Fondo de pantalla: *${themes[command]}*`)
  }

  if (command === 'bot') {
    return m.reply(
      [
        `🧽 *${config.botName}* — Fondo de Bikini`,
        '',
        `📌 Versión: *${config.version}*`,
        `🔑 Prefijo: *${(db.prefix || config.prefix).join(' ')}*`,
        `👑 Owner: *${config.owners?.[0]?.name || '—'}*`,
        `⏱️ Activo: *${Math.floor(process.uptime() / 60)} min*`,
        `🔗 Repo: https://github.com/jhondzn03-bit/botcraft-legacy`,
        '',
        `📜 *Últimos cambios*`,
        ...String(globalThis.__botcraftLastLog || 'Sin cambios recientes.').split('\n').slice(0, 3)
      ].join('\n')
    )
  }

  if (command === 'actualizacion') {
    return m.reply(
      [
        `🔄 *ACTUALIZACIONES DE ${config.botName}*`,
        '',
        `📌 Versión actual: *${config.version}*`,
        'Repositorio: https://github.com/jhondzn03-bit/botcraft-legacy',
        '',
        `El owner puede actualizar con *${prefix}update* (hace git pull + reinicio).`
      ].join('\n')
    )
  }

  if (command === 'callgp' || command === 'mention') {
    if (!m.isGroup) return m.reply(config.messages.onlyGroup)
    const participants = (metadata?.participants || []).map((p) => p.id).filter(Boolean)
    if (!participants.length) return m.reply('⚠️ No hay miembros para mencionar.')
    const mentions = participants.map((jid) => mentionJid(jid, metadata))
    return conn.sendMessage(
      m.chat,
      {
        text: `${raw ? `${raw}\n\n` : ''}${mentions.map((jid) => `@${String(jid).split('@')[0]}`).join(' ')}`,
        mentions
      },
      { quoted: m.raw }
    )
  }

  if (command === 'canalid') {
    const channelUrl = config.menu?.channelUrl || ''
    const id = String(channelUrl).split('/').filter(Boolean).pop() || '—'
    return m.reply(`📢 *CANAL OFICIAL*\n\n🆔 ID: \`${id}\`\n🔗 ${channelUrl || 'No configurado'}`)
  }

  if (command === 'cmd18') {
    return m.reply('🔞 Este bot no tiene comandos +18. Solo diversión sana en Fondo de Bikini 🍍')
  }

  if (command === 'corean' || command === 'kora') {
    const phrases = [
      '안녕하세요 (annyeonghaseyo) = Hola',
      '감사합니다 (kamsahamnida) = Gracias',
      '사랑해 (saranghae) = Te quiero',
      '맛있어요 (masisseoyo) = Está delicioso',
      '화이팅 (hwaiting) = ¡Ánimo!'
    ]
    return m.reply(`🇰🇷 *Coreano*\n\n${pickRandom(phrases)}`)
  }

  if (command === 'cregistrar') {
    return m.reply(`📝 Usa *${prefix}reg <nombre>* para registrarte.`)
  }

  if (command === 'gen') {
    const name = randomName()
    return m.reply(
      [
        '🪪 *IDENTIDAD ALEATORIA*',
        '',
        `👤 Nombre: *${name}*`,
        `📧 Correo: *${name.toLowerCase().replace(/\s+/g, '.')}${randomInt(1, 99)}@example.com*`,
        `📱 Teléfono: *+503 ${randomInt(6000, 7999)}-${randomInt(1000, 9999)}*`,
        `📍 Ciudad: *${pickRandom(['San Salvador', 'Santa Ana', 'San Miguel', 'Fondo de Bikini'])}*`
      ].join('\n')
    )
  }

  if (command === 'getcaption') {
    const quoted = m.quoted
    if (!quoted) return m.reply(`💬 Responde a un mensaje con *${prefix}getcaption*.`)
    return m.reply(`💬 *Contenido del mensaje*\n\n${quoted.body || '(sin texto)'}`)
  }

  if (command === 'getprofile') {
    const target = resolveTargetJid(m, raw) || m.sender
    const other = db.user(target)
    const mention = mentionJid(target, metadata)
    return m.reply(
      [
        `👤 *PERFIL DE @${String(mention).split('@')[0]}*`,
        '',
        `📝 Nombre: *${other.name || displayName(target, metadata)}*`,
        `💰 Cartera: *${other.coins || 0}* · 🏦 Banco: *${other.bank || 0}*`,
        `⭐ XP: *${other.xp || 0}*`,
        other.desc ? `📖 Descripción: ${other.desc}` : '',
        other.birthday ? `🎂 Cumpleaños: ${other.birthday}` : '',
        other.fav ? `💖 Favorito: ${other.fav}` : '',
        other.genre ? `🏷️ Género: ${other.genre}` : '',
        other.afk ? '💤 AFK' : ''
      ]
        .filter(Boolean)
        .join('\n'),
      { mentions: [mention] }
    )
  }

  if (command === 'groupsearch') {
    if (!raw) return m.reply(`🔎 Uso: *${prefix}groupsearch <nombre>*`)
    let groups = {}
    try {
      groups = await conn.groupFetchAllParticipating()
    } catch {
      groups = {}
    }
    const list = Object.values(groups || {})
      .filter((group) => String(group.subject || '').toLowerCase().includes(raw.toLowerCase()))
      .slice(0, 10)
    if (!list.length) return m.reply(`🔎 No encontré grupos del bot con *${raw}*.`)
    return m.reply(
      [`🔎 *GRUPOS: ${raw}*`, '', ...list.map((group) => `• *${group.subject}*\n  \`${group.id}\` · ${group.size ?? group.participants?.length ?? '?'} miembros`)].join('\n')
    )
  }

  if (command === 'hacker') {
    const target = resolveTargetJid(m, raw) || m.sender
    const mention = mentionJid(target, metadata)
    return m.reply(
      [
        '💻 *HACKEO EN PROCESO...*',
        '',
        `> Objetivo: @${String(mention).split('@')[0]}`,
        `> IP: ${randomInt(10, 255)}.${randomInt(0, 255)}.${randomInt(0, 255)}.${randomInt(1, 255)}`,
        `> Puerto: ${randomInt(20, 9999)}`,
        '> ██████████ 100%',
        '',
        '✅ Broma completada. No se hackeó a nadie 😎'
      ].join('\n'),
      { mentions: [mention] }
    )
  }

  if (command === 'horoscopo' || command === 'zodiac') {
    const query = raw.toLowerCase()
    const sign = ZODIAC.find(([name]) => query.includes(name)) || ZODIAC[new Date().getDate() % ZODIAC.length]
    const phrases = [
      'Hoy es un buen día para tomar decisiones con calma.',
      'Una sorpresa agradable llegará por mensaje.',
      'Evita discutir por cosas pequeñas.',
      'Tu esfuerzo pronto dará frutos.',
      'Es momento de cuidar tu energía y descansar.',
      'Alguien cercano necesita tu ayuda hoy.'
    ]
    return m.reply(
      [`${sign[1]} *HORÓSCOPO — ${sign[0].toUpperCase()}*`, '', `📅 ${sign[2]}`, '', pickRandom(phrases), '', `🔢 Número de suerte: *${randomInt(1, 100)}*`, `🍀 Color: *${pickRandom(['azul', 'verde', 'dorado', 'rojo', 'violeta', 'blanco'])}*`].join('\n')
    )
  }

  if (command === 'id') {
    return m.reply(
      [
        '🆔 *IDENTIFICADORES*',
        '',
        `💬 Chat: \`${m.chat}\``,
        `👤 Sender: \`${m.sender}\``,
        `📱 Número: *${m.senderNumber || bareJid(m.sender)}*`,
        `🤖 Bot: \`${conn?.user?.id || '—'}\``,
        m.isGroup ? `👥 Grupo: \`${m.chat}\`` : ''
      ]
        .filter(Boolean)
        .join('\n')
    )
  }

  if (command === 'ip2') {
    if (!raw) return m.reply(`🌐 Uso: *${prefix}ip2 <IP o dominio>*`)
    const data = await getJson(`http://ip-api.com/json/${encodeURIComponent(raw)}?fields=status,country,regionName,city,isp,query,timezone,lat,lon`, { timeout: 12000 })
    if (data?.status !== 'success') return m.reply('⚠️ No pude consultar esa IP o dominio.')
    return m.reply(
      [
        `🌐 *IP: ${data.query}*`,
        '',
        `🏳️ País: *${data.country}*`,
        `🗺️ Región: *${data.regionName}*`,
        `🏙️ Ciudad: *${data.city}*`,
        `📡 ISP: *${data.isp}*`,
        `🕒 Zona horaria: *${data.timezone}*`,
        `📍 Coordenadas: ${data.lat}, ${data.lon}`
      ].join('\n')
    )
  }

  if (command === 'iss') {
    const data = await getJson('http://api.open-notify.org/iss-now.json', { timeout: 12000 })
    const pos = data?.iss_position
    if (!pos) return m.reply('🛰️ No pude obtener la posición de la ISS.')
    return m.reply(
      [
        '🛰️ *ESTACIÓN ESPACIAL INTERNACIONAL (ISS)*',
        '',
        `📍 Latitud: *${pos.latitude}*`,
        `📍 Longitud: *${pos.longitude}*`,
        `🌍 Mapa: https://www.google.com/maps?q=${pos.latitude},${pos.longitude}`,
        `🕒 Hora: ${new Date().toUTCString()}`
      ].join('\n')
    )
  }

  if (command === 'ittsostupid' || command === 'stupid') {
    const target = resolveTargetJid(m, raw) || m.sender
    const mention = mentionJid(target, metadata)
    return m.reply(`🤪 @${String(mention).split('@')[0]} es *${randomInt(10, 101)}%* tonto.`, { mentions: [mention] })
  }

  if (command === 'lisapresenta') {
    const target = resolveTargetJid(m, raw) || m.sender
    const mention = mentionJid(target, metadata)
    const facts = [
      'es la persona más divertida del grupo',
      'siempre trae buena energía',
      'tiene un talento secreto para el karaoke',
      'es fanático de las hamburguesas de Fondo de Bikini',
      'nunca falla un plan para comer'
    ]
    return m.reply(`🌸 *Lisa presenta a @${String(mention).split('@')[0]}*: ${pickRandom(facts)}.`, { mentions: [mention] })
  }

  if (command === 'minecraft') {
    const tips = [
      'Nunca caves directamente hacia abajo: puedes caer en lava.',
      'Duerme en una cama para fijar tu punto de reaparición.',
      'Lleva siempre comida y antorchas a las cuevas.',
      'Los aldeanos pueden intercambiar objetos valiosos.',
      'Construye un refugio sencillo antes de que llegue la noche.'
    ]
    return m.reply(`⛏️ *MINECRAFT*\n\n${pickRandom(tips)}`)
  }

  if (command === 'nserie') {
    const serial = `${randomInt(1000, 9999)}-${randomInt(1000, 9999)}-${randomInt(1000, 9999)}-${randomInt(1000, 9999)}`
    return m.reply(`🔢 *Número de serie generado*\n\n\`${serial}\``)
  }

  if (command === 'patricio') {
    const quotes = [
      '«¡Es el mejor día de mi vida!»',
      '«¿Eso fue una estrella? No, era una roca… ¡blasfemia!»',
      '«No soy un tonto, ¡solo tengo suerte!»',
      '«Vamos a hacerlo otra vez, pero mejor.»',
      '«La magia existe y se llama amistad.»'
    ]
    return m.reply(`🚀 *PATRICIO ESTRELLA*\n\n${pickRandom(quotes)}`)
  }

  if (command === 'planeta') {
    return m.reply(`🪐 *DATO DEL PLANETA*\n\n${pickRandom(FACTS.planeta)}`)
  }

  if (command === 'space') {
    return m.reply(`🌌 *DATO ESPACIAL*\n\n${pickRandom(FACTS.space)}`)
  }

  if (command === 'tech' || command === 'technology') {
    return m.reply(`💻 *DATO TECNOLÓGICO*\n\n${pickRandom(FACTS.tech)}`)
  }

  if (command === 'pubg') {
    const target = resolveTargetJid(m, raw) || m.sender
    const mention = mentionJid(target, metadata)
    return m.reply(
      [
        '🎮 *PUBG MOBILE — RESULTADO*',
        '',
        `👤 Jugador: @${String(mention).split('@')[0]}`,
        `🏆 Posición: *#${randomInt(1, 101)}*`,
        `💥 Kills: *${randomInt(0, 20)}*`,
        `💰 Daño: *${randomInt(100, 3000)}*`,
        `🎯 Precisión: *${randomInt(10, 100)}%*`
      ].join('\n'),
      { mentions: [mention] }
    )
  }

  if (command === 'randomprofile') {
    if (!m.isGroup) return m.reply('🎲 Solo funciona en grupos.')
    const participants = (metadata?.participants || []).map((p) => p.id).filter(Boolean)
    if (!participants.length) return m.reply('⚠️ No hay miembros en el grupo.')
    const target = pickRandom(participants)
    const other = db.user(target)
    const mention = mentionJid(target, metadata)
    return m.reply(
      [
        `🎲 *PERFIL ALEATORIO*`,
        '',
        `👤 @${String(mention).split('@')[0]}`,
        `💰 ${other.coins || 0} monedas · ⭐ ${other.xp || 0} XP`,
        `🎂 ${other.birthday || 'Sin cumpleaños'}`,
        `📖 ${other.desc || 'Sin descripción'}`
      ].join('\n'),
      { mentions: [mention] }
    )
  }

  if (command === 'readmore') {
    const content = raw || m.quoted?.body || ''
    if (!content) return m.reply(`📖 Uso: *${prefix}readmore <texto>*`)
    if (content.length <= 120) return m.reply(content)
    await m.reply(`${content.slice(0, 100)}…\n\n🔽 *Ver más*`)
    return m.reply(content)
  }

  if (command === 'reenviar') {
    const quoted = m.quoted
    if (!quoted) return m.reply(`📨 Responde a un mensaje con *${prefix}reenviar <número|grupo>*`)
    const rawTarget = raw.split(/\s+/)[0] || ''
    const target = rawTarget.includes('@')
      ? rawTarget
      : `${digitsOf(rawTarget)}@s.whatsapp.net`
    if (!rawTarget || (!rawTarget.includes('@') && digitsOf(rawTarget).length < 8)) {
      return m.reply(`📨 Indica el destinatario: *${prefix}reenviar 50312345678*`)
    }
    const type = String(quoted.mtype || '')
    if (quoted.isMedia || /image|video|audio|document|sticker/.test(type)) {
      const buffer = await quoted.download()
      const payload = type.includes('image')
        ? { image: buffer, caption: quoted.body || '' }
        : type.includes('video')
          ? { video: buffer, caption: quoted.body || '' }
          : type.includes('audio')
            ? { audio: buffer, mimetype: quoted.mimetype || 'audio/mpeg' }
            : type.includes('sticker')
              ? { sticker: buffer }
              : { document: buffer, mimetype: quoted.mimetype || 'application/octet-stream', fileName: 'archivo' }
      await conn.sendMessage(target, payload)
    } else {
      await conn.sendMessage(target, { text: quoted.body || '📨 Mensaje reenviado' })
    }
    return m.reply('📨 Mensaje reenviado.')
  }

  if (command === 'savecontact' || command === 'vcard') {
    const parts = raw.split(/\s*\|\s*|\s*,\s*/)
    let name = ''
    let number = ''
    if (parts.length >= 2) {
      name = parts[0].trim()
      number = digitsOf(parts[1])
    } else {
      const target = resolveTargetJid(m, raw) || m.sender
      number = digitsOf(bareJid(target))
      name = displayName(target, metadata) || number
    }
    if (!number || number.length < 8) {
      return m.reply(`📇 Uso: *${prefix}${command} Nombre | 50312345678*`)
    }
    const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nTEL;type=CELL;type=VOICE;waid=${number}:+${number}\nEND:VCARD`
    return conn.sendMessage(
      m.chat,
      { contacts: { displayName: name, contacts: [{ vcard }] } },
      { quoted: m.raw }
    )
  }

  if (command === 'setautor') {
    if (!raw) return m.reply(user.stickerAuthor ? `🎨 Autor de stickers: *${user.stickerAuthor}*` : `🎨 Uso: *${prefix}setautor <nombre>*`)
    user.stickerAuthor = raw.slice(0, 40)
    db.scheduleSave(500)
    return m.reply(`🎨 Autor de stickers guardado: *${user.stickerAuthor}*`)
  }

  if (command === 'setchattime') {
    if (!m.isGroup) return m.reply('⏱️ Solo en grupos.')
    const value = raw.toLowerCase()
    let seconds = 86400
    if (['off', 'no', '0', 'desactivar'].includes(value)) seconds = 0
    else if (/^\d+$/.test(value)) seconds = Math.min(90 * 86400, Math.max(0, Number(value) * 3600))
    try {
      await conn.sendMessage(m.chat, { disappearingMessagesInChat: seconds })
      return m.reply(seconds ? `⏱️ Mensajes temporales activados: *${Math.round(seconds / 3600)} h*.` : '⏱️ Mensajes temporales desactivados.')
    } catch (error) {
      chat.disappearTime = seconds
      db.scheduleSave(500)
      return m.reply(`⏱️ Tiempo configurado (${seconds ? `${Math.round(seconds / 3600)} h` : 'desactivado'}).`)
    }
  }

  if (command === 'stt') {
    return m.reply(voiceNoteHelp(prefix))
  }

  if (command === 'temp') {
    return m.reply(`🌡️ Usa *${prefix}clima <ciudad>* para consultar el tiempo.`)
  }

  if (command === 'text' || command === 'txt') {
    // ya manejado arriba
  }

  if (command === 'time' || command === 'nowa' || command === 'timevn') {
    const zone = command === 'timevn' ? 'Asia/Ho_Chi_Minh' : 'America/El_Salvador'
    const label = command === 'timevn' ? 'Vietnam' : 'El Salvador'
    const now = new Date().toLocaleString('es-ES', { timeZone: zone, dateStyle: 'full', timeStyle: 'medium' })
    return m.reply(`🕒 *Hora en ${label}*\n\n${now}`)
  }

  if (command === 'tinyurl') {
    const link = firstUrl(raw) || raw
    if (!/^https?:\/\//i.test(link)) return m.reply(`🔗 Uso: *${prefix}tinyurl https://ejemplo.com*`)
    const response = await fetch(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(link)}`, {
      signal: AbortSignal.timeout(12000),
      headers: { 'user-agent': UA }
    })
    if (!response.ok) return m.reply('⚠️ No pude acortar el enlace.')
    const short = (await response.text()).trim()
    return m.reply(`🔗 *Enlace acortado*\n\n${short}`)
  }

  if (command === 'totexto') {
    const media = await quotedMedia(m, ['image'])
    if (!media) return m.reply(`🔤 Responde a una imagen con *${prefix}totexto*.`)
    if (!visionEnabled()) return m.reply('⚠️ La lectura de imágenes necesita configurar la IA de visión (variables de entorno).')
    await m.reply(config.messages.wait)
    const answer = await analyzeScreenshot({ buffer: media.buffer, mimetype: 'image/jpeg', caption: 'Transcribe todo el texto visible en la imagen.', jid: m.sender })
    const parts = answer?.parts?.length ? answer.parts : ['No pude leer texto en la imagen.']
    for (const part of parts) await m.reply(part)
    return
  }

  if (command === 'tovn') {
    const media = await quotedMedia(m, ['audio', 'video'])
    if (!media) return m.reply(`🎙️ Responde a un audio o video con *${prefix}tovn* para convertirlo en nota de voz.`)
    await m.reply(config.messages.wait)
    const audio = await toVoiceNote(media.buffer)
    return conn.sendMessage(m.chat, { audio, mimetype: 'audio/ogg; codecs=opus', ptt: true }, { quoted: m.raw })
  }

  if (command === 'wastalk') {
    const number = digitsOf(raw)
    if (number.length < 8) return m.reply(`📱 Uso: *${prefix}wastalk 50312345678*`)
    let exists = true
    let jid = `${number}@s.whatsapp.net`
    if (typeof conn.onWhatsApp === 'function') {
      try {
        const result = await conn.onWhatsApp(jid)
        exists = Boolean(result?.[0]?.exists)
        if (result?.[0]?.jid) jid = result[0].jid
      } catch {
        /* se asume que existe */
      }
    }
    const userData = db.user(jid)
    return m.reply(
      [
        `📱 *WHATSAPP STALK*`,
        '',
        `🔢 Número: *+${number}*`,
        `✅ En WhatsApp: *${exists ? 'Sí' : 'No'}*`,
        `🆔 JID: \`${jid}\``,
        `👤 Nombre en el bot: *${userData.name || 'Desconocido'}*`,
        `🔗 https://wa.me/${number}`
      ].join('\n')
    )
  }

  if (command === 'webinfo') {
    const link = firstUrl(raw) || raw
    if (!/^https?:\/\//i.test(link)) return m.reply(`🌐 Uso: *${prefix}webinfo https://ejemplo.com*`)
    const response = await fetch(link, { redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': UA } })
    const html = await response.text()
    const pickMeta = (prop) => {
      const patterns = [
        new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]+content=["']([^"']+)["']`, 'i'),
        new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${prop}["']`, 'i')
      ]
      for (const re of patterns) {
        const match = html.match(re)
        if (match) return match[1]
      }
      return ''
    }
    const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]?.trim() || pickMeta('og:title')
    const description = pickMeta('og:description') || pickMeta('description')
    return m.reply(
      [
        `🌐 *WEBINFO*`,
        '',
        `🔗 URL: ${response.url || link}`,
        `📶 Estado: *${response.status}*`,
        `🏷️ Título: *${title || 'Sin título'}*`,
        description ? `📝 Descripción: ${description}` : '',
        `🧩 Servidor: *${response.headers.get('server') || '—'}*`,
        `📦 Tamaño: *${formatBytes(html.length)}*`
      ]
        .filter(Boolean)
        .join('\n')
    )
  }

  if (command === 'whatmusic') {
    const media = await quotedMedia(m, ['audio', 'video'])
    if (!media) return m.reply(`🎵 Responde a un audio con *${prefix}whatmusic*.`)
    return m.reply('🎵 No pude identificar la canción: el servicio de reconocimiento no está disponible en este momento.')
  }

  if (command === 'leerqr') {
    const media = await quotedMedia(m, ['image'])
    if (!media) return m.reply(`🔳 Responde a una imagen con QR y envía *${prefix}leerqr*.`)
    await m.reply(config.messages.wait)
    try {
      const form = new FormData()
      form.append('file', new Blob([media.buffer], { type: 'image/png' }), 'qr.png')
      const response = await fetch('https://api.qrserver.com/v1/read-qr-code/', {
        method: 'POST',
        body: form,
        signal: AbortSignal.timeout(20000)
      })
      const data = await response.json()
      const text = data?.[0]?.symbol?.[0]?.data
      if (!text) return m.reply('⚠️ No encontré ningún QR en la imagen.')
      return m.reply(`🔳 *CONTENIDO DEL QR*\n\n${text}`)
    } catch (error) {
      return m.reply(`⚠️ No pude leer el QR: ${String(error.message || error).slice(0, 140)}`)
    }
  }

  if (command === 'antitraba') {
    const target = resolveTargetJid(m, raw) || m.sender
    const mention = mentionJid(target, metadata)
    return m.reply(`🔓 @${String(mention).split('@')[0]} tiene *${randomInt(10, 101)}%* de traba.`, { mentions: [mention] })
  }

  return m.reply(`⚠️ Comando *${command}* no reconocido.`)
}

const voiceNoteHelp = (prefix) =>
  `🎙️ *Transcripción de audio* — ${config.botName}\n\n` +
  'Este bot no tiene configurado un servicio de voz a texto.\n' +
  `Puedes escribir el texto directamente o usar *${prefix}ia on* en el grupo para preguntas por texto.`
