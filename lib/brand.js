/**
 * Identidad configurable del bot: nombre, emoji y nombre de SPAM SPARKY.
 * El propietario los cambia con .setnamebot, .setemojibot y .setspamname.
 * Se guardan en data/database.json para que sobrevivan al reinicio.
 */
import config from '../config.js'
import db from './database.js'

const DEFAULTS = {
  botName: config.botName,
  botEmoji: config.botEmoji,
  spamName: config.spamName
}

export const brandDefaults = () => ({ ...DEFAULTS })

export const brandInfo = () => ({
  botName: config.botName,
  botEmoji: config.botEmoji,
  spamName: config.spamName
})

/** Aplica los valores guardados a la configuración en memoria. */
export const applyBrand = (brand = {}) => {
  if (!brand || typeof brand !== 'object') return brandInfo()
  if (brand.botName) config.botName = String(brand.botName).slice(0, 40)
  if (brand.spamName) config.spamName = String(brand.spamName).slice(0, 40)
  if (brand.botEmoji) {
    const emoji = String(brand.botEmoji).slice(0, 16)
    config.botEmoji = emoji
    config.headerEmoji = emoji
  }
  return brandInfo()
}

export const cleanBrandName = (input, { max = 40, label = 'nombre' } = {}) => {
  const clean = String(input || '').replace(/\s+/g, ' ').trim()
  if (!clean) throw new Error(`Escribe el ${label}.`)
  if (clean.length > max) throw new Error(`El ${label} puede tener hasta ${max} caracteres.`)
  return clean
}

export const cleanBrandEmoji = (input) => {
  const clean = String(input || '').trim()
  if (!clean) throw new Error('Escribe un emoji.')
  if (/[a-zA-Z0-9\s]/.test(clean)) throw new Error('El emoji no puede tener letras, números ni espacios.')
  return [...clean].slice(0, 2).join('')
}

/** Guarda uno o varios campos y aplica el cambio al instante. */
export const saveBrand = async (patch = {}) => {
  const next = { ...(db.data.settings.brand || {}) }
  for (const key of ['botName', 'botEmoji', 'spamName']) {
    if (patch[key] !== undefined) next[key] = patch[key]
  }
  db.data.settings.brand = next
  applyBrand(next)
  await db.write()
  return brandInfo()
}

/** Vuelve un campo a su valor por defecto (el de config.js / entorno). */
export const resetBrand = async (key) => {
  const next = { ...(db.data.settings.brand || {}) }
  delete next[key]
  db.data.settings.brand = next
  const fallback = {}
  if (DEFAULTS[key]) fallback[key] = DEFAULTS[key]
  applyBrand(fallback)
  await db.write()
  return brandInfo()
}
