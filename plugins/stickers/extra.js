import sharp from 'sharp'
import { createSticker } from '../../lib/sticker.js'
import { firstUrl, getBuffer } from '../../lib/functions.js'

const escapeXml = (text = '') =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const wrap = (text, max = 18) => {
  const words = String(text || '').split(/\s+/).filter(Boolean)
  const lines = []
  let current = ''
  for (const word of words) {
    if ((current + ' ' + word).trim().length > max) {
      if (current) lines.push(current)
      current = word
    } else current = (current + ' ' + word).trim()
  }
  if (current) lines.push(current)
  return lines.slice(0, 7)
}

const svgSticker = async (svg) => {
  const png = await sharp(Buffer.from(svg)).png().toBuffer()
  return createSticker(png)
}

const sourceBuffer = async (m, text) => {
  const quoted = m.quoted?.isMedia ? m.quoted : null
  const source = quoted || (m.isMedia ? m : null)
  if (source) return source.download()
  const url = firstUrl(text)
  if (url) return getBuffer(url)
  return null
}

const help = (prefix = '.') =>
  [
    '🩹 *STICKERS EXTRA*',
    '',
    `▸ *${prefix}qc* (responde a un mensaje) → cita como sticker`,
    `▸ *${prefix}brat <texto>* → sticker estilo brat`,
    `▸ *${prefix}scircle* (imagen o sticker) → sticker circular`,
    `▸ *${prefix}scustom* (imagen o sticker) → sticker con marco`,
    `▸ *${prefix}emojimix 😀😂* → mezcla dos emojis`,
    '',
    '— 🐦‍⬛ Cuervo Géminis'
  ].join('\n')

export default {
  name: 'qc',
  alias: ['brat', 'scircle', 'scustom', 'emojimix'],
  category: 'stickers',
  desc: 'Crea stickers de cita (qc), texto (brat), circulares, con marco y mezcla de emojis',
  usage: 'qc (responde) | brat <texto> | scircle | scustom | emojimix 😀😂',
  cooldown: 5,
  async run(m, { command, text, conn, prefix }) {
    if (command === 'qc') {
      const quoted = m.quoted
      if (!quoted) return m.reply(`💬 Responde a un mensaje con *${prefix}qc* para citarlo como sticker.`)
      const author = String(quoted.sender || '').split('@')[0]
      const body = String(quoted.text || '').trim()
      if (!body) return m.reply('⚠️ Ese mensaje no tiene texto para citar.')
      const lines = wrap(body.length > 140 ? `${body.slice(0, 140)}…` : body)
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">
        <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b2a4a"/><stop offset="1" stop-color="#0d1424"/></linearGradient></defs>
        <rect width="512" height="512" fill="url(#g)"/>
        <rect x="36" y="36" width="440" height="440" rx="44" fill="#132038" stroke="#ffd54f" stroke-width="6"/>
        <circle cx="96" cy="96" r="26" fill="#ffd54f"/>
        <text x="140" y="106" fill="#ffffff" font-family="DejaVu Sans, Arial" font-size="30" font-weight="bold">@${escapeXml(author.slice(0, 14))}</text>
        ${lines
          .map(
            (line, index) =>
              `<text x="72" y="${190 + index * 48}" fill="#f5f7ff" font-family="DejaVu Sans, Arial" font-size="38">${escapeXml(line)}</text>`
          )
          .join('')}
        <text x="256" y="450" fill="#8fd3ff" font-family="DejaVu Sans, Arial" font-size="22" text-anchor="middle">🐦‍⬛ Cuervo Géminis</text>
      </svg>`
      const sticker = await svgSticker(svg)
      return conn.sendMessage(m.chat, { sticker }, { quoted: m.raw })
    }

    if (command === 'brat') {
      const body = String(text || '').trim()
      if (!body) return m.reply(`✏️ Escribe el texto. Ejemplo: *${prefix}brat hola*`)
      const lines = wrap(body, 14)
      const size = lines.length > 3 ? 54 : 76
      const startY = 256 - ((lines.length - 1) * size) / 2
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">
        <rect width="512" height="512" fill="#ffffff"/>
        <g filter="blur(1px)">
        ${lines
          .map(
            (line, index) =>
              `<text x="256" y="${startY + index * size}" fill="#000000" font-family="DejaVu Sans, Arial" font-size="${size}" font-weight="bold" text-anchor="middle">${escapeXml(line)}</text>`
          )
          .join('')}
        </g>
      </svg>`
      const sticker = await svgSticker(svg)
      return conn.sendMessage(m.chat, { sticker }, { quoted: m.raw })
    }

    if (command === 'emojimix') {
      const chars = [...String(text || '').replace(/\s+/g, '')].slice(0, 4)
      if (chars.length < 2) return m.reply(`✏️ Envía dos emojis. Ejemplo: *${prefix}emojimix 😀😂*`)
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">
        <rect width="512" height="512" fill="#fff8e1"/>
        <text x="190" y="330" font-size="210" text-anchor="middle">${escapeXml(chars[0])}</text>
        <text x="322" y="330" font-size="210" text-anchor="middle">${escapeXml(chars[1])}</text>
      </svg>`
      const sticker = await svgSticker(svg)
      return conn.sendMessage(m.chat, { sticker }, { quoted: m.raw })
    }

    const buffer = await sourceBuffer(m, text)
    if (!buffer) return m.reply(help(prefix))

    if (command === 'scircle') {
      const rounded = await sharp(buffer, { failOn: 'none' })
        .resize(512, 512, { fit: 'cover' })
        .png()
        .toBuffer()
      const mask = Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><circle cx="256" cy="256" r="248" fill="#fff"/></svg>'
      )
      const cut = await sharp(rounded)
        .composite([{ input: mask, blend: 'dest-in' }])
        .png()
        .toBuffer()
      const sticker = await createSticker(cut)
      return conn.sendMessage(m.chat, { sticker }, { quoted: m.raw })
    }

    // scustom: marco redondeado con borde de Cuervo Géminis.
    const base = await sharp(buffer, { failOn: 'none' })
      .resize(440, 440, { fit: 'cover' })
      .png()
      .toBuffer()
    const mask = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="440" height="440"><rect width="440" height="440" rx="56" fill="#fff"/></svg>'
    )
    const rounded = await sharp(base)
      .composite([{ input: mask, blend: 'dest-in' }])
      .png()
      .toBuffer()
    const frame = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" rx="82" fill="#ffd54f"/></svg>'
    )
    const final = await sharp(frame)
      .composite([{ input: rounded, left: 36, top: 36 }])
      .png()
      .toBuffer()
    const sticker = await createSticker(final)
    return conn.sendMessage(m.chat, { sticker }, { quoted: m.raw })
  }
}
