import fs from 'node:fs'
import path from 'node:path'
import { bareJid, digitsOf, sameJid, isOwner } from './functions.js'

const file = path.join(process.cwd(), 'data', 'muted-users.json')

function load() {
  try {
    if (!fs.existsSync(file)) return {}
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'))
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function save(data) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, JSON.stringify(data, null, 2))
}

/**
 * Compara dos identificadores de usuario de forma tolerante a LID/teléfono.
 */
function sameIdentity(a, b) {
  if (!a || !b) return false
  if (a === b) return true
  try {
    if (sameJid(a, b)) return true
  } catch {
    /* ignore */
  }
  const ba = bareJid(a)
  const bb = bareJid(b)
  if (ba && bb && ba === bb) return true
  const da = digitsOf(ba)
  const db = digitsOf(bb)
  if (da.length >= 8 && da.length <= 15 && da === db) return true
  return false
}

function matchesAny(storedList, candidates) {
  return (storedList || []).some((stored) =>
    (candidates || []).some((candidate) => sameIdentity(stored, candidate))
  )
}

export function isMuted(chat, userOrCandidates) {
  const data = load()
  const candidates = Array.isArray(userOrCandidates)
    ? userOrCandidates
    : [userOrCandidates]
  return matchesAny(data[chat], candidates)
}

export function muteUser(chat, userOrIdentifiers) {
  const data = load()
  if (!data[chat]) data[chat] = []
  const ids = Array.isArray(userOrIdentifiers)
    ? userOrIdentifiers
    : [userOrIdentifiers]
  for (const id of ids) {
    if (!id) continue
    if (isOwner(id)) continue
    if (!matchesAny(data[chat], [id])) data[chat].push(String(id))
  }
  save(data)
}

export function mutedList(chat) {
  const data = load()
  return Array.isArray(data[chat]) ? data[chat].slice() : []
}

export function unmuteUser(chat, userOrIdentifiers) {
  const data = load()
  const ids = Array.isArray(userOrIdentifiers)
    ? userOrIdentifiers
    : [userOrIdentifiers]
  data[chat] = (data[chat] || []).filter(
    (stored) => !ids.some((id) => sameIdentity(stored, id))
  )
  save(data)
}

const muteNoticeCooldown = new Map()

export async function deleteIfMuted(m, conn) {
  if (!m?.isGroup) return false

  const candidates = [
    m.key?.participant,
    m.key?.participantPn,
    m.key?.participantAlt,
    m.sender,
    m.senderNumber ? `${m.senderNumber}@s.whatsapp.net` : null,
    m.senderNumber
  ].filter(Boolean)

  if (candidates.some((c) => isOwner(c))) return false
  if (!isMuted(m.chat, candidates)) return false

  try {
    await conn.sendMessage(m.chat, { delete: m.key })
  } catch (e) {
    console.error('[MUTE] Error borrando mensaje:', e?.message || e)
    return false
  }

  // Aviso breve para que el usuario sepa por qué no se publica su mensaje.
  const key = `${m.chat}:${m.senderNumber || m.sender}`
  const now = Date.now()
  const last = muteNoticeCooldown.get(key) || 0
  if (now - last > 10000) {
    muteNoticeCooldown.set(key, now)
    const target = m.sender
    await conn
      .sendMessage(m.chat, {
        text: `🔇 @${String(m.senderNumber || m.sender).split('@')[0]} estás silenciado en este grupo; tus mensajes se eliminan automáticamente.`,
        mentions: target ? [target] : []
      })
      .catch(() => {})
  }
  return true
}