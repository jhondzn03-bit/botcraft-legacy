import sharp from 'sharp'

const MAX_SIDE = 4096

/**
 * Mejora una imagen: reescala con Lanczos y aplica enfoque suave.
 * Sirve para "pasar a HD" fotos pequeñas o borrosas sin depender de APIs.
 */
export const enhanceImage = async (buffer, { scale = 2, sharpen = 1.2 } = {}) => {
  const image = sharp(buffer, { failOn: 'none' }).rotate()
  const metadata = await image.metadata()
  const width = Math.min(Math.round((metadata.width || 1080) * scale), MAX_SIDE)
  const height = Math.min(Math.round((metadata.height || 1080) * scale), MAX_SIDE)

  let pipeline = image
    .resize({ width, height, fit: 'inside', kernel: 'lanczos3' })
    .modulate({ brightness: 1.02, saturation: 1.05 })
    .normalise()

  if (sharpen > 0) pipeline = pipeline.sharpen({ sigma: sharpen })

  return pipeline.png({ compressionLevel: 9 }).toBuffer()
}

/**
 * Reescala a un multiplicador exacto (2x, 3x, 4x) manteniendo la proporción.
 */
export const upscaleImage = async (buffer, scale = 2) => {
  const image = sharp(buffer, { failOn: 'none' }).rotate()
  const metadata = await image.metadata()
  const factor = Math.min(Math.max(Number(scale) || 2, 2), 4)
  const width = Math.min(Math.round((metadata.width || 720) * factor), MAX_SIDE)

  return image
    .resize({ width, kernel: 'lanczos3' })
    .sharpen({ sigma: 0.8 })
    .png({ compressionLevel: 9 })
    .toBuffer()
}

const escapeXml = (text = '') =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/**
 * Meme clásico: franja superior e inferior con texto blanco.
 */
export const memeImage = async (buffer, { top = '', bottom = '' } = {}) => {
  const image = sharp(buffer, { failOn: 'none' }).rotate()
  const metadata = await image.metadata()
  const width = metadata.width || 720
  const height = metadata.height || 720
  const fontSize = Math.max(18, Math.round(width / (top.length > 18 || bottom.length > 18 ? 11 : 8)))
  const band = Math.round(fontSize * 2.6)

  const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="shadow"><feDropShadow dx="0" dy="0" stdDeviation="2" flood-opacity="0.9"/></filter>
    </defs>
    ${top ? `<rect x="0" y="0" width="${width}" height="${band}" fill="rgba(0,0,0,0.55)"/>` : ''}
    ${bottom ? `<rect x="0" y="${height - band}" width="${width}" height="${band}" fill="rgba(0,0,0,0.55)"/>` : ''}
    ${
      top
        ? `<text x="50%" y="${band / 2}" fill="#fff" font-family="Impact, Arial Black, Arial" font-size="${fontSize}" text-anchor="middle" dominant-baseline="middle" filter="url(#shadow)">${escapeXml(top)}</text>`
        : ''
    }
    ${
      bottom
        ? `<text x="50%" y="${height - band / 2}" fill="#fff" font-family="Impact, Arial Black, Arial" font-size="${fontSize}" text-anchor="middle" dominant-baseline="middle" filter="url(#shadow)">${escapeXml(bottom)}</text>`
        : ''
    }
  </svg>`

  return sharp(buffer, { failOn: 'none' })
    .rotate()
    .resize({ width, height, fit: 'inside' })
    .composite([{ input: Buffer.from(svg), gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toBuffer()
}

const PIPS = {
  1: [[50, 50]],
  2: [
    [30, 30],
    [70, 70]
  ],
  3: [
    [30, 30],
    [50, 50],
    [70, 70]
  ],
  4: [
    [32, 32],
    [68, 32],
    [32, 68],
    [68, 68]
  ],
  5: [
    [32, 32],
    [68, 32],
    [50, 50],
    [32, 68],
    [68, 68]
  ],
  6: [
    [32, 28],
    [68, 28],
    [32, 50],
    [68, 50],
    [32, 72],
    [68, 72]
  ]
}

/**
 * Cara de un dado como PNG (para enviarla como sticker o imagen).
 */
export const diceFace = async (value = 1, size = 512) => {
  const face = PIPS[Number(value)] || PIPS[1]
  const radius = Math.round(size * 0.09)
  const pipRadius = Math.round(size * 0.055)
  const svg = `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="face" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#d9d9d9"/>
      </linearGradient>
    </defs>
    <rect x="18" y="18" width="${size - 36}" height="${size - 36}" rx="${radius}" ry="${radius}"
      fill="url(#face)" stroke="#111" stroke-width="${size * 0.02}"/>
    ${face
      .map(
        ([x, y]) =>
          `<circle cx="${(x / 100) * size}" cy="${(y / 100) * size}" r="${pipRadius}" fill="#111"/>`
      )
      .join('')}
  </svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}
