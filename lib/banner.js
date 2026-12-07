import fs from 'fs-extra'
import path from 'path'
import sharp from 'sharp'
import config from '../config.js'
import db from './database.js'

// Ruta absoluta: si el proceso se reinicia desde otra carpeta (PM2, systemd,
// Docker), el banner se sigue encontrando igual.
export const bannerFile = path.resolve(config.dataDir, 'banner.jpg')

/**
 * Ruta del banner activo.
 *
 * Si la base de datos perdió la referencia pero la imagen sigue en disco
 * (reinicios, respaldos viejos, pruebas), se recupera sola en vez de
 * quedarse sin banner.
 */
export const getBannerPath = () => {
  const stored = db.data?.settings?.banner

  if (stored && typeof stored === 'string' && fs.existsSync(stored)) return stored

  if (fs.existsSync(bannerFile)) {
    if (db.data?.settings) {
      db.data.settings.banner = bannerFile
      db.scheduleSave?.()
    }
    return bannerFile
  }

  return null
}

/**
 * Guarda la imagen del banner (se normaliza a JPEG 640x360 como máximo).
 * El segundo parámetro permite usarla en pruebas sin tocar el banner real.
 */
export const saveBanner = async (buffer, file = bannerFile) => {
  const normalized = await sharp(buffer)
    .resize(640, 360, { fit: 'cover' })
    .jpeg({ quality: 82 })
    .toBuffer()

  await fs.ensureDir(path.dirname(file))
  await fs.writeFile(file, normalized)

  if (db.data) {
    db.data.settings.banner = file
    await db.write()
  }

  return file
}

export const removeBanner = async (file = getBannerPath() || bannerFile) => {
  await fs.remove(file).catch(() => {})

  if (db.data) {
    db.data.settings.banner = null
    await db.write()
  }
}

export const getBannerBuffer = async () => {
  const file = getBannerPath()
  if (!file) return null
  if (!(await fs.pathExists(file))) return null
  try {
    return await fs.readFile(file)
  } catch {
    return null
  }
}

/**
 * Contexto que pega el banner al mensaje del menú (una sola burbuja).
 */
export const bannerContext = async (title = config.botName) => {
  const thumbnail = await getBannerBuffer()
  if (!thumbnail) return null
  return {
    externalAdReply: {
      title,
      body: config.menu.footer,
      thumbnail,
      mediaType: 1,
      renderLargerThumbnail: true,
      showAdAttribution: false,
      sourceUrl: config.menu.bannerUrl
    }
  }
}
