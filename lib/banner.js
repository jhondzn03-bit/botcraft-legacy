import fs from 'fs-extra'
import path from 'path'
import sharp from 'sharp'
import config from '../config.js'
import db from './database.js'

// Ruta absoluta: si el proceso se reinicia desde otra carpeta (PM2, systemd,
// Docker), el banner se sigue encontrando igual.
export const bannerFile = path.resolve(config.dataDir, 'banner.jpg')
// Banner y foto de perfil de Bob Esponja que vienen con el bot.
export const defaultBannerFile = path.resolve('assets', 'banner.jpg')
export const defaultPfpFile = path.resolve('assets', 'bob-pfp.jpg')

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

  // Sin banner propio: se usa el banner de Bob Esponja incluido en el bot.
  if (fs.existsSync(defaultBannerFile)) return defaultBannerFile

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
      ...(config.menu.bannerUrl ? { sourceUrl: config.menu.bannerUrl } : {})
    }
  }
}

/**
 * Pone la foto de perfil de Bob Esponja la primera vez que el bot conecta.
 * Después no se repite; el dueño puede cambiarla con .setpfp.
 */
export const applyDefaultPfp = async (sock) => {
  if (!sock?.user?.id || !sock?.updateProfilePicture) return false
  if (db.data?.settings?.pfpApplied) return false
  if (!fs.existsSync(defaultPfpFile)) return false
  const buffer = await fs.readFile(defaultPfpFile)
  await sock.updateProfilePicture(sock.user.id, buffer)
  if (db.data?.settings) {
    db.data.settings.pfpApplied = true
    db.scheduleSave?.()
  }
  return true
}
