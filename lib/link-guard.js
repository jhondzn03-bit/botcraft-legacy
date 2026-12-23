/**
 * Bloqueo de enlaces para números concretos en un grupo concreto.
 * La regla vive en config.linkGuard (código de invitación + números).
 * También bloquea enlaces de invitación concretos dentro de un grupo.
 */
import config from '../config.js'

const cache = new Map()

export const resetLinkGuardCache = () => cache.clear()

export const normalizeGuardNumber = (value = '') =>
  String(value).split('@')[0].split(':')[0].replace(/\D/g, '')

/** Devuelve el código de invitación de un enlace o texto (o null). */
export const extractInviteCode = (input = '') => {
  const match = String(input).match(/(?:chat\.whatsapp\.com\/(?:invite\/)?|invite=)([A-Za-z0-9_-]{10,})/)
  return match ? match[1] : null
}

/** Devuelve todos los códigos de invitación que aparecen en un texto. */
export const inviteCodesOf = (text = '') => {
  const codes = new Set()
  const regex = /(?:https?:\/\/)?chat\.whatsapp\.com\/(?:invite\/)?([A-Za-z0-9_-]{10,})/g
  let match
  while ((match = regex.exec(String(text))) !== null) codes.add(match[1])
  return [...codes]
}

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

/**
 * Comprueba si el mensaje contiene un enlace de invitación prohibido en este
 * grupo. Devuelve { message } cuando hay que borrarlo, o null.
 */
export const blockedLinkRule = async (conn, m) => {
  const rules = config.linkGuard?.blockedLinks
  if (!Array.isArray(rules) || !rules.length) return null
  if (!m?.isGroup) return null
  const codes = inviteCodesOf(m.body || '')
  if (!codes.length) return null
  for (const rule of rules) {
    if (!rule?.inviteCode || !Array.isArray(rule.blocked) || !rule.blocked.length) continue
    if (!codes.some((code) => rule.blocked.includes(code))) continue
    const jid = await resolveGuardedGroup(conn, rule.inviteCode)
    if (!jid || String(jid) !== String(m.chat)) continue
    return { message: rule.message || '' }
  }
  return null
}
