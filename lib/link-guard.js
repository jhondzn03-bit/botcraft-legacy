/**
 * Bloqueo de enlaces para números concretos en un grupo concreto.
 * La regla vive en config.linkGuard (código de invitación + números).
 */
import config from '../config.js'

const cache = new Map()

export const resetLinkGuardCache = () => cache.clear()

export const normalizeGuardNumber = (value = '') =>
  String(value).split('@')[0].split(':')[0].replace(/\D/g, '')

const resolveGuardedGroup = async (conn, code) => {
  if (cache.has(code)) return cache.get(code)
  if (typeof conn?.groupGetInviteInfo !== 'function') return null
  const info = await conn.groupGetInviteInfo(code).catch(() => null)
  const jid = info?.id || null
  if (jid) cache.set(code, jid)
  return jid
}

/**
 * Devuelve la regla cuando el mensaje viene del número bloqueado en el grupo
 * indicado. En cualquier otro caso devuelve null.
 */
export const linkGuardRule = async (conn, m) => {
  const rule = config.linkGuard
  if (!rule?.inviteCode || !Array.isArray(rule.numbers) || !rule.numbers.length) return null
  if (!m?.isGroup) return null
  const number = normalizeGuardNumber(m.senderNumber || m.sender)
  const blocked = rule.numbers.map(normalizeGuardNumber)
  if (!number || !blocked.includes(number)) return null
  const jid = await resolveGuardedGroup(conn, rule.inviteCode)
  if (!jid || String(jid) !== String(m.chat)) return null
  return rule
}
