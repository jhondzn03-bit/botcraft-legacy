import fs from 'fs-extra'
import path from 'path'
import sharp from 'sharp'
import config from '../config.js'
import db from './database.js'

// Ruta absoluta: si el proceso se reinicia desde otra carpeta (PM2, systemd,
// Docker), el banner se sigue encontrando igual.
export const bannerFile = path.resolve(config.dataDir, 'banner.jpg')
// Banner y foto de perfil de Cuervo Géminis que vienen con el bot.
// (El archivo conserva su nombre viejo para no romper instalaciones.)
export const defaultBannerFile = path.resolve('assets', 'banner.jpg')
export const defaultPfpFile = path.resolve('assets', 'bob-pfp.jpg')
// Vídeo de cabecera del menú (2 min, con voz y música) que viene con el bot.
export const menuVideoFile = path.resolve('assets', 'banner-menu.mp4')

/**
 * Vídeo del menú con sonido. Devuelve el archivo local si existe; si no,
 * devuelve null para que el menú use el vídeo de respaldo en línea.
 */
export const getMenuVideo = async () => {
  try {
    if (!(await fs.pathExists(menuVideoFile))) return null
    const buffer = await fs.readFile(menuVideoFile)
    if (!buffer.length) return null
    return { video: buffer, mimetype: 'video/mp4', gifPlayback: false }
  } catch {
    return null
  }
}

/**
 * Ruta del banner activo.
 *
 * Si la base de datos perdió la referencia pero la imagen sigue en disco
 * (reinicios, respaldos viejos, pruebas), se recupera sola en vez de
 * quedarse sin banner.
 */
export const getBannerPath = () => {
  const settings = db.data?.settings || {}
  const stored = settings.banner
  // Solo se respeta un banner guardado si se puso a propósito con .setbanner.
  // Un banner viejo de una versión anterior se cambia por el de Cuervo Géminis.
  const custom = settings.bannerCustom === true
  if (custom && stored && typeof stored === 'string' && fs.existsSync(stored)) return stored

  // Sin banner propio: se usa el banner de Cuervo Géminis incluido en el bot.
  if (fs.existsSync(defaultBannerFile)) return defaultBannerFile

  return null
}

/**
 * Guarda la imagen del banner (se normaliza a JPEG 640x360 como máximo).
 * El segundo parámetro permite usarla en pruebas sin tocar el banner real.
 */
export const saveBanner = async (buffer, file = bannerFile) => {
  const normalized = await sharp(buffer)
    .resize(1280, 720, { fit: 'cover' })
    .jpeg({ quality: 92 })
    .toBuffer()

  await fs.ensureDir(path.dirname(file))
  await fs.writeFile(file, normalized)

  if (db.data) {
    db.data.settings.banner = file
    db.data.settings.bannerCustom = true
    await db.write()
  }

  return file
}

export const removeBanner = async (file = getBannerPath() || bannerFile) => {
  const target = file === defaultBannerFile ? null : file
  if (target) await fs.remove(target).catch(() => {})

  if (db.data) {
    db.data.settings.banner = null
    db.data.settings.bannerCustom = false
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

// Cambia este número cuando se reemplace la foto de perfil para que el bot
// vuelva a ponerla al conectar.
export const PFP_VERSION = 2

/**
 * Pone la foto de perfil de Cuervo Géminis al conectar. Se repite solo cuando
 * cambia la versión de la imagen; el dueño puede cambiarla con .setpfp.
 */
export const applyDefaultPfp = async (sock) => {
  if (!sock?.user?.id || !sock?.updateProfilePicture) return false
  const settings = db.data?.settings
  if (settings?.pfpApplied && Number(settings.pfpVersion || 1) >= PFP_VERSION) return false
  if (!fs.existsSync(defaultPfpFile)) return false
  const buffer = await fs.readFile(defaultPfpFile)
  await sock.updateProfilePicture(sock.user.id, buffer)
  if (settings) {
    settings.pfpApplied = true
    settings.pfpVersion = PFP_VERSION
    db.scheduleSave?.()
  }
  return true
}
