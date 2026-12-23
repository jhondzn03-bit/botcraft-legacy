import config from '../config.js'

/** Mínimo de miembros para que el bot o un subbot se una a un grupo. */
export const minJoinMembers = () => Number(config.groupJoin?.minMembers || 10)

const inviteCodeOf = (value = '') => {
  const match = String(value || '').match(/(?:chat\.whatsapp\.com\/(?:invite\/)?|invite=)([A-Za-z0-9_-]+)/)
  return match ? match[1] : ''
}

/** Códigos de invitación de nuestros propios grupos (se permiten aunque sean pequeños). */
export const ownInviteCodes = () => {
  const codes = new Set()
  for (const code of config.groupJoin?.ownCodes || []) {
    if (code) codes.add(String(code))
  }
  const official = inviteCodeOf(config.menu?.groupUrl)
  if (official) codes.add(official)
  return codes
}

export const isOwnInvite = (code) => ownInviteCodes().has(String(code || '').trim())

/**
 * Devuelve true si el grupo es demasiado pequeño para unirse.
 * Nuestros propios grupos siempre se permiten.
 * Si no se conoce el tamaño, no se permite (para evitar grupos pequeños).
 */
export const tooSmallToJoin = (info, code = '') => {
  if (isOwnInvite(code)) return false
  const size = Number(info?.size)
  if (!Number.isFinite(size) || size <= 0) return true
  return size < minJoinMembers()
}
